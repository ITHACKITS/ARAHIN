import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { computeCalibration } from "../src/core/spatial/projection.js";
import { BuildingSchema, CanvasMetaSchema, FloorDraftSchema } from "../src/core/spatial/schemas.js";
import { recomputeAndValidateFloor } from "../src/core/spatial/topology-validator.js";
import { GeminiVisionAdapter, buildGeminiModelChain } from "../src/core/vision/gemini-adapter.js";
import { postProcessVisionExtraction } from "../src/core/vision/graph-postprocessor.js";
import {
  FallbackVisionOrchestrator,
  FloorplanVisionProvider,
  RawVisionExtraction,
  VisionExtractionError,
} from "../src/core/vision/provider.js";
import { SpatialRepository } from "../src/db/repository.js";

const DB_URL =
  process.env.TEST_DATABASE_URL ??
  "postgresql://arahin_user:arahin_local_rnd_pw@127.0.0.1:5438/arahin_spatial";

describe("Layer 2 Vision AI Pipeline, Dual-Key Mode, Failover & Graph Post-Processor", () => {
  let repo: SpatialRepository;
  let tmpUploads: string;

  beforeAll(async () => {
    tmpUploads = await fs.mkdtemp(path.join(os.tmpdir(), "arahin-vision-"));
    repo = new SpatialRepository(DB_URL);
    await repo.migrate();
  });

  afterAll(async () => {
    await repo.close();
    await fs.rm(tmpUploads, { recursive: true, force: true });
  });

  it("defaults AQ. and AIza Google AI Studio keys to Gemini Developer API and allows explicit Vertex opt-in", () => {
    const studioAqAdapter = new GeminiVisionAdapter("AQ.sample_aistudio_key_12345");
    const studioAizaAdapter = new GeminiVisionAdapter("AIzaSySampleStudioKey1234567890");
    const vertexOptInAdapter = new GeminiVisionAdapter(
      "AQ.sample_vertex_key_12345",
      "gemini-3.5-flash",
      45_000,
      1,
      true,
    );
    expect(studioAqAdapter.isVertexExpressMode).toBe(false);
    expect(studioAizaAdapter.isVertexExpressMode).toBe(false);
    expect(vertexOptInAdapter.isVertexExpressMode).toBe(true);
    expect(buildGeminiModelChain("gemini-3.5-flash")).toEqual([
      "gemini-3.5-flash",
      "gemini-3.1-flash-lite",
      "gemini-3.5-flash-lite",
    ]);
  });

  it("snaps 8px corridor gaps, projects doors 30px onto hallway, and yields 100% connected BFS graph", () => {
    const canvas = CanvasMetaSchema.parse({
      width_px: 1000,
      height_px: 1000,
      letterbox_pad_x_px: 0,
      letterbox_pad_y_px: 125,
      effective_width_px: 1000,
      effective_height_px: 750,
      image_url: "/img.png",
    });

    const rawAiOutput: RawVisionExtraction = {
      rooms: [
        {
          temp_id: "r1",
          code: "R-101",
          name: "Lobby Informasi",
          category: "lobby",
          polygon_px: [
            [100, 200],
            [380, 200],
            [380, 440],
            [100, 440],
          ],
          confidence: 0.94,
        },
        {
          temp_id: "r2",
          code: null,
          name: null, // unreadable text -> must trigger human review warning!
          category: "unknown",
          polygon_px: [
            [420, 200],
            [760, 200],
            [760, 440],
            [420, 440],
          ],
          confidence: 0.68,
        },
      ],
      openings_and_facilities: [
        {
          temp_id: "p_entry",
          kind: "main_entrance",
          attached_room_temp_id: null,
          label: "Pintu Utama",
          point_px: [85, 480],
          width_px: 30,
          confidence: 0.96,
        },
        {
          temp_id: "p_d1",
          kind: "room_door",
          attached_room_temp_id: "r1",
          label: null,
          point_px: [240, 448], // 8 px away from room wall y=440 & ~32 px from corridor y=480
          width_px: 20,
          confidence: 0.9,
        },
        {
          temp_id: "p_d2",
          kind: "room_door",
          attached_room_temp_id: "r2",
          label: null,
          point_px: [590, 446],
          width_px: 20,
          confidence: 0.82,
        },
        {
          temp_id: "p_stairs",
          kind: "stairs_emergency",
          attached_room_temp_id: null,
          label: "Tangga Darurat",
          point_px: [880, 445],
          width_px: 24,
          confidence: 0.91,
        },
      ],
      corridor_centerlines: [
        // Two slightly misaligned corridor polylines with an 8px gap at x=450..458!
        {
          polyline_px: [
            [90, 480],
            [450, 480],
          ],
          confidence: 0.9,
        },
        {
          polyline_px: [
            [458, 482],
            [900, 480],
          ],
          confidence: 0.89,
        },
      ],
    };

    const assembled = postProcessVisionExtraction("fl_post", rawAiOutput, canvas);
    expect(assembled.rooms).toHaveLength(2);
    expect(assembled.rooms[1].needs_human_review).toBe(true);

    const building = BuildingSchema.parse({
      id: "bld_post",
      slug: "post-test",
      name: "Post Test",
    });
    const cal = computeCalibration({
      point_a_px: [100, 480],
      point_b_px: [900, 480],
      real_distance_m: 40,
    });
    const draft = FloorDraftSchema.parse({
      id: "fl_post",
      building_id: "bld_post",
      floor_number: 1,
      floor_label: "Lantai 1",
      status: "draft_review",
      canvas,
      calibration: cal,
      rooms: assembled.rooms,
      navigation_graph: assembled.navigation_graph,
    });

    const validated = recomputeAndValidateFloor(building, draft);
    expect(validated.validation.is_publishable).toBe(true);
    expect(validated.validation.unreachable_room_ids).toHaveLength(0);
    const warnCodes = validated.validation.review_warnings.map((w) => w.code);
    expect(warnCodes).toContain("ROOM_MISSING_LABEL");
    expect(warnCodes).toContain("LOW_CONFIDENCE_ROOM");
  });

  it("handles provider failover cleanly and records extraction_failed when all providers fail", async () => {
    const failingPrimary: FloorplanVisionProvider = {
      name: "gemini",
      isConfigured: () => true,
      async extractFloorplan() {
        throw new VisionExtractionError("Simulated HTTP 429 quota exceeded", "gemini", true, 502);
      },
    };

    const workingFallback: FloorplanVisionProvider = {
      name: "qwen",
      isConfigured: () => true,
      async extractFloorplan() {
        return {
          rooms: [
            {
              temp_id: "r1",
              code: "101",
              name: "Lobby",
              category: "lobby",
              polygon_px: [
                [150, 220],
                [400, 220],
                [400, 440],
                [150, 440],
              ],
              confidence: 0.91,
            },
          ],
          openings_and_facilities: [
            {
              temp_id: "m1",
              kind: "main_entrance",
              attached_room_temp_id: null,
              label: "Main",
              point_px: [120, 480],
              width_px: 24,
              confidence: 0.95,
            },
            {
              temp_id: "d1",
              kind: "room_door",
              attached_room_temp_id: "r1",
              label: null,
              point_px: [275, 440],
              width_px: 20,
              confidence: 0.9,
            },
          ],
          corridor_centerlines: [
            {
              polyline_px: [
                [120, 480],
                [450, 480],
              ],
              confidence: 0.92,
            },
          ],
        };
      },
    };

    const appWithFailover = createApp({
      repo,
      uploadDir: tmpUploads,
      allowedOrigins: "*",
      visionOrchestrator: new FallbackVisionOrchestrator([failingPrimary, workingFallback]),
      postProcessExtraction: postProcessVisionExtraction,
    });

    const bRes = await appWithFailover.request("/api/v1/buildings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Failover Test Building" }),
    });
    const { building } = (await bRes.json()) as { building: { id: string } };

    const sampleBuf = await fs.readFile(path.resolve(process.cwd(), "../samples/tower-sains-lt1.png"));
    const form = new FormData();
    form.append("file", new File([sampleBuf], "lt1.png", { type: "image/png" }));
    form.append("floor_number", "1");

    const upRes = await appWithFailover.request(`/api/v1/buildings/${building.id}/floors/upload`, {
      method: "POST",
      body: form,
    });
    const { floor: upFloor } = (await upRes.json()) as { floor: { id: string } };

    // Trigger /extract -> primary fails, fallback succeeds!
    const extRes = await appWithFailover.request(
      `/api/v1/buildings/${building.id}/floors/${upFloor.id}/extract`,
      { method: "POST" },
    );
    expect(extRes.status).toBe(200);
    const extData = (await extRes.json()) as {
      provider_used: string;
      floor: { status: string; rooms: unknown[] };
    };
    expect(extData.provider_used).toBe("qwen");
    expect(extData.floor.status).toBe("draft_review");
    expect(extData.floor.rooms).toHaveLength(1);

    // Now test total failure -> status becomes extraction_failed
    const appAllFail = createApp({
      repo,
      uploadDir: tmpUploads,
      allowedOrigins: "*",
      visionOrchestrator: new FallbackVisionOrchestrator([failingPrimary]),
      postProcessExtraction: postProcessVisionExtraction,
    });
    const failRes = await appAllFail.request(
      `/api/v1/buildings/${building.id}/floors/${upFloor.id}/extract`,
      { method: "POST" },
    );
    expect(failRes.status).toBe(502);
    const checkFloor = await appAllFail.request(
      `/api/v1/buildings/${building.id}/floors/${upFloor.id}`,
    );
    const checkData = (await checkFloor.json()) as { floor: { status: string } };
    expect(checkData.floor.status).toBe("extraction_failed");
  });
});
