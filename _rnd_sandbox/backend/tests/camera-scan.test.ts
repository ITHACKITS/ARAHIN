import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { applyOrthogonalSnap } from "../src/core/spatial/camera-stitcher.js";
import { DoorSignOcrProvider } from "../src/core/vision/gemini-adapter.js";
import { DepthAnythingVggtWebhookAdapter } from "../src/core/vision/lab-gpu-adapter.js";
import {
  MultiFrameOrchestrator,
  MultiFrameReconstructorProvider,
} from "../src/core/vision/multi-frame-reconstructor.js";
import { SpatialRepository } from "../src/db/repository.js";

const DB_URL =
  process.env.TEST_DATABASE_URL ??
  "postgresql://arahin_user:arahin_local_rnd_pw@127.0.0.1:5438/arahin_spatial";

describe("Phase 1.5 Camera-Scan Multi-Room Stitching, 360 Reconstruct & Door-Sign OCR", () => {
  let repo: SpatialRepository;
  let tmpUploads: string;
  let samplePngBuf: Buffer;

  beforeAll(async () => {
    tmpUploads = await fs.mkdtemp(path.join(os.tmpdir(), "arahin-cam-"));
    repo = new SpatialRepository(DB_URL);
    await repo.migrate();
    samplePngBuf = await fs.readFile(path.resolve(process.cwd(), "../samples/tower-sains-lt1.png"));
  });

  afterAll(async () => {
    await repo.close();
    await fs.rm(tmpUploads, { recursive: true, force: true });
  });

  it("snaps near-orthogonal walls within 12 degrees to crisp 90-degree room polygons", () => {
    const slightlyCrooked: Array<[number, number]> = [
      [0, 0],
      [6, 0],
      [6.25, 4.0], // ~3.5 deg off 90 deg
      [0.15, 4.1],
    ];
    const snapped = applyOrthogonalSnap(slightlyCrooked, 12);
    expect(snapped.length).toBe(5); // closed ring
    // Edge 2 should now be virtually vertical (same X as vertex 1)
    expect(Math.abs(snapped[2][0] - snapped[1][0])).toBeLessThan(0.05);
  });

  it("stitches Room 1 and Room 2 via shared door (CombinedFloorPlanCanvas), auto-calibrates 1000x1000, and passes BFS publish", async () => {
    const app = createApp({
      repo,
      uploadDir: tmpUploads,
      allowedOrigins: "*",
    });

    const bRes = await app.request("/api/v1/buildings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Gedung Uji Kamera Multi-Ruang" }),
    });
    const { building } = (await bRes.json()) as { building: { id: string } };

    // Scan Room 1 on floorId="new" (creates floor directly from camera without prior upload!)
    const scan1 = await app.request(`/api/v1/buildings/${building.id}/floors/new/camera-scan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "replace",
        floor_number: 2,
        floor_label: "Lantai 2 Kamera",
        compass_north_deg: 0,
        capture_source: "orientation_raycast",
        rooms: [
          {
            temp_id: "r_a",
            code: "R-201",
            name: "Ruang Rapat 201",
            category: "office",
            polygon_local_m: [
              [0, 0],
              [6, 0],
              [6, 4],
              [0, 4],
            ],
            orthogonal_snap: true,
          },
        ],
        openings_and_facilities: [
          {
            temp_id: "d_a",
            kind: "room_door",
            attached_room_temp_id: "r_a",
            label: "Pintu Penghubung 201",
            point_local_m: [6, 2],
            door_width_m: 1.0,
          },
          {
            temp_id: "e_a",
            kind: "stairs_emergency",
            attached_room_temp_id: null,
            label: "Tangga Darurat Lt 2",
            point_local_m: [7.5, 2],
          },
        ],
      }),
    });
    expect(scan1.status).toBe(201);
    const { floor: floorAfter1 } = (await scan1.json()) as {
      floor: {
        id: string;
        calibration: { meters_per_pixel: number } | null;
        rooms: Array<{ id: string }>;
        navigation_graph: { nodes: Array<{ id: string; kind: string }> };
        validation: { is_publishable: boolean };
      };
    };
    expect(floorAfter1.calibration).not.toBeNull();
    expect(floorAfter1.rooms).toHaveLength(1);
    expect(floorAfter1.validation.is_publishable).toBe(true);

    const doorNode = floorAfter1.navigation_graph.nodes.find((n) => n.kind === "room_door")!;
    expect(doorNode).toBeDefined();

    // Append Room 2 anchored to Room 1's shared door!
    const scan2 = await app.request(
      `/api/v1/buildings/${building.id}/floors/${floorAfter1.id}/camera-scan`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "append_via_door",
          capture_source: "webxr_hit_test",
          rooms: [
            {
              temp_id: "r_b",
              code: "R-202",
              name: "Ruang Studio 202",
              category: "classroom",
              polygon_local_m: [
                [0, 0],
                [5, 0],
                [5, 4],
                [0, 4],
              ],
              orthogonal_snap: true,
              anchor_shared_door: {
                existing_door_node_id: doorNode.id,
                local_door_point_m: [0, 2],
                local_outward_heading_deg: 180,
              },
            },
          ],
          openings_and_facilities: [
            {
              temp_id: "d_b",
              kind: "room_door",
              attached_room_temp_id: "r_b",
              label: "Pintu Studio 202",
              point_local_m: [0, 2],
              door_width_m: 1.0,
            },
          ],
        }),
      },
    );
    expect(scan2.status).toBe(201);
    const { floor: floorAfter2 } = (await scan2.json()) as {
      floor: {
        rooms: unknown[];
        geojson: { features: Array<{ properties: { feature_kind: string } }> };
        validation: { is_publishable: boolean; unreachable_room_ids: string[] };
      };
    };
    expect(floorAfter2.rooms).toHaveLength(2);
    expect(floorAfter2.validation.is_publishable).toBe(true);
    expect(floorAfter2.validation.unreachable_room_ids).toHaveLength(0);
    // Must contain 3D wall_segments and door_openings for both stitched rooms
    const doorFeats = floorAfter2.geojson.features.filter(
      (f) => f.properties.feature_kind === "door_opening",
    );
    expect(doorFeats.length).toBeGreaterThanOrEqual(2);
  });

  it("validates 4..8 sweep frames, rejects SVG, runs multi-frame reconstructor & door-sign OCR, and keeps Lab GPU hook inactive by default", async () => {
    const labHookDisabled = new DepthAnythingVggtWebhookAdapter("");
    expect(labHookDisabled.isConfigured()).toBe(false);

    const mockReconstructor: MultiFrameReconstructorProvider = {
      name: "gemini_360",
      isConfigured: () => true,
      async reconstructFromFrames(frames) {
        expect(frames).toHaveLength(4);
        return {
          mode: "replace",
          compass_north_deg: frames[0].meta.yaw_deg,
          capture_source: "camera_360_ai",
          rooms: [
            {
              temp_id: "r_360",
              code: "LAB-A",
              name: "Lab Robotika",
              category: "classroom",
              polygon_local_m: [
                [-3, -2.5],
                [3, -2.5],
                [3, 2.5],
                [-3, 2.5],
              ],
              height_m: 2.8,
              orthogonal_snap: true,
              anchor_shared_door: null,
              confidence: 0.84,
            },
          ],
          openings_and_facilities: [
            {
              temp_id: "d_360",
              kind: "room_door",
              attached_room_temp_id: "r_360",
              label: "Pintu Lab Robotika",
              point_local_m: [0, -2.5],
              door_width_m: 0.9,
              heading_deg: 180,
              confidence: 0.85,
            },
          ],
          corridor_centerlines_m: [],
        };
      },
    };

    const mockDoorOcr: DoorSignOcrProvider = {
      name: "gemini",
      isConfigured: () => true,
      async extractDoorSign() {
        return {
          code: "R-402",
          name: "Ruang Kelas 402",
          category: "classroom",
          confidence: 0.94,
          raw_text: "R-402 RUANG KELAS 402",
        };
      },
    };

    const app = createApp({
      repo,
      uploadDir: tmpUploads,
      allowedOrigins: "*",
      multiFrameOrchestrator: new MultiFrameOrchestrator([labHookDisabled, mockReconstructor]),
      doorSignOcrProvider: mockDoorOcr,
    });

    const bRes = await app.request("/api/v1/buildings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Gedung Uji 360" }),
    });
    const { building } = (await bRes.json()) as { building: { id: string } };

    // Less than 4 frames must return 400
    const badForm = new FormData();
    badForm.append("frames", new File([samplePngBuf], "f0.png", { type: "image/png" }));
    badForm.append("frames_meta", JSON.stringify([{ index: 0, yaw_deg: 0, pitch_deg: 0, camera_height_m: 1.4 }]));
    const tooFewRes = await app.request(
      `/api/v1/buildings/${building.id}/floors/new/camera-reconstruct`,
      { method: "POST", body: badForm },
    );
    expect(tooFewRes.status).toBe(400);

    // 4 valid frames must succeed and include honest CAMERA_360_SCALE_REVIEW warning
    const okForm = new FormData();
    const metas = [];
    for (let i = 0; i < 4; i++) {
      okForm.append("frames", new File([samplePngBuf], `f${i}.png`, { type: "image/png" }));
      metas.push({ index: i, yaw_deg: i * 90, pitch_deg: -10, camera_height_m: 1.4 });
    }
    okForm.append("frames_meta", JSON.stringify(metas));
    okForm.append("floor_number", "3");
    okForm.append("floor_label", "Lantai 3 Sapuan");

    const okRes = await app.request(
      `/api/v1/buildings/${building.id}/floors/new/camera-reconstruct`,
      { method: "POST", body: okForm },
    );
    expect(okRes.status).toBe(201);
    const reconData = (await okRes.json()) as {
      provider_used: string;
      floor: { validation: { review_warnings: Array<{ code: string }> } };
    };
    expect(reconData.provider_used).toBe("gemini_360");
    expect(reconData.floor.validation.review_warnings.map((w) => w.code)).toContain(
      "CAMERA_360_SCALE_REVIEW",
    );

    // Test Door-Sign OCR endpoint (valid PNG -> 200, fake SVG -> 415)
    const ocrForm = new FormData();
    ocrForm.append("file", new File([samplePngBuf], "sign.png", { type: "image/png" }));
    const ocrRes = await app.request("/api/v1/vision/door-sign-ocr", {
      method: "POST",
      body: ocrForm,
    });
    expect(ocrRes.status).toBe(200);
    const ocrData = (await ocrRes.json()) as { sign: { code: string; name: string } };
    expect(ocrData.sign.code).toBe("R-402");

    const badOcrForm = new FormData();
    badOcrForm.append(
      "file",
      new File([Buffer.from("<svg><script>x()</script></svg>")], "bad.png", { type: "image/png" }),
    );
    const badOcrRes = await app.request("/api/v1/vision/door-sign-ocr", {
      method: "POST",
      body: badOcrForm,
    });
    expect(badOcrRes.status).toBe(415);
  });
});
