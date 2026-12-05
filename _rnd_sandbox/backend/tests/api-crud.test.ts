import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { SpatialRepository } from "../src/db/repository.js";

const DB_URL =
  process.env.TEST_DATABASE_URL ??
  "postgresql://arahin_user:arahin_local_rnd_pw@127.0.0.1:5438/arahin_spatial";

describe("Layer 1 Backend API, Image Guard, CORS, and PostgreSQL Lifecycle", () => {
  let repo: SpatialRepository;
  let tmpUploads: string;
  let app: ReturnType<typeof createApp>;
  let samplePngBuffer: Buffer;

  beforeAll(async () => {
    tmpUploads = await fs.mkdtemp(path.join(os.tmpdir(), "arahin-uploads-"));
    repo = new SpatialRepository(DB_URL);
    await repo.migrate();

    app = createApp({
      repo,
      uploadDir: tmpUploads,
      allowedOrigins: "http://localhost:3000,https://*.vercel.app",
      adminToken: "arahin_dev_admin_token",
      requireStrictAuth: false,
    });

    const samplePath = path.resolve(process.cwd(), "../samples/tower-sains-lt1.png");
    samplePngBuffer = await fs.readFile(samplePath);
  });

  afterAll(async () => {
    await repo.close();
    await fs.rm(tmpUploads, { recursive: true, force: true });
  });

  it("allows Vercel preview wildcard CORS and blocks untrusted origins", async () => {
    const okRes = await app.request("/api/v1/health", {
      headers: { Origin: "https://arahin-ui-team-preview.vercel.app" },
    });
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get("access-control-allow-origin")).toBe(
      "https://arahin-ui-team-preview.vercel.app",
    );

    const badRes = await app.request("/api/v1/health", {
      headers: { Origin: "https://evil-attacker.example.com" },
    });
    expect(badRes.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("rejects SVG and fake PNG text files via binary magic bytes with HTTP 415", async () => {
    const bRes = await app.request("/api/v1/buildings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Gedung Uji Keamanan" }),
    });
    expect(bRes.status).toBe(201);
    const { building } = (await bRes.json()) as { building: { id: string } };

    const svgForm = new FormData();
    svgForm.append(
      "file",
      new File([Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')], "evil.png", {
        type: "image/png",
      }),
    );
    svgForm.append("floor_number", "1");

    const uploadRes = await app.request(`/api/v1/buildings/${building.id}/floors/upload`, {
      method: "POST",
      body: svgForm,
    });
    expect(uploadRes.status).toBe(415);
  });

  it("executes full lifecycle: upload 1200x900 -> 1000x1000 letterbox -> calibrate -> block disconnected publish (422) -> connect & publish (200) -> <80KB bundle", async () => {
    const bRes = await app.request("/api/v1/buildings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Tower Sains Uji CRUD",
        origin_lng: 107.6107,
        origin_lat: -6.8915,
        north_bearing_deg: 10,
      }),
    });
    expect(bRes.status).toBe(201);
    const { building } = (await bRes.json()) as { building: { id: string; slug: string } };

    // Upload 1200x900 sample floorplan
    const form = new FormData();
    form.append("file", new File([samplePngBuffer], "tower-sains-lt1.png", { type: "image/png" }));
    form.append("floor_number", "1");
    form.append("floor_label", "Lantai Dasar");

    const upRes = await app.request(`/api/v1/buildings/${building.id}/floors/upload`, {
      method: "POST",
      body: form,
    });
    expect(upRes.status).toBe(201);
    const { floor: uploadedFloor } = (await upRes.json()) as {
      floor: { id: string; status: string; canvas: { width_px: number; height_px: number; letterbox_pad_y_px: number } };
    };
    expect(uploadedFloor.status).toBe("uploaded");
    expect(uploadedFloor.canvas.width_px).toBe(1000);
    expect(uploadedFloor.canvas.height_px).toBe(1000);
    expect(uploadedFloor.canvas.letterbox_pad_y_px).toBe(125); // 1200x900 -> 1000x750 + 125 top/bottom pad

    // Verify served image has no EXIF and is exactly 1000x1000
    const imgRes = await app.request(`/api/v1/buildings/${building.id}/floors/${uploadedFloor.id}/image`);
    expect(imgRes.status).toBe(200);
    const servedBuf = Buffer.from(await imgRes.arrayBuffer());
    const meta = await sharp(servedBuf).metadata();
    expect(meta.width).toBe(1000);
    expect(meta.height).toBe(1000);
    expect(meta.exif).toBeUndefined();

    // Calibrate two points across corridor: 800 px = 40 m
    const calRes = await app.request(
      `/api/v1/buildings/${building.id}/floors/${uploadedFloor.id}/calibration`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          point_a_px: [100, 500],
          point_b_px: [900, 500],
          real_distance_m: 40,
        }),
      },
    );
    expect(calRes.status).toBe(200);

    // Save draft with disconnected room (missing edge) -> must fail publish with 422
    const disconnectedPayload = {
      rooms: [
        {
          id: "rm_101",
          code: "R-101",
          name: "Lobby Informasi",
          category: "lobby",
          polygon_px: [
            [100, 210],
            [350, 210],
            [350, 440],
            [100, 440],
          ],
        },
        {
          id: "rm_102",
          code: "R-102",
          name: "Ruang Seminar",
          category: "classroom",
          polygon_px: [
            [400, 210],
            [750, 210],
            [750, 440],
            [400, 440],
          ],
        },
      ],
      navigation_graph: {
        nodes: [
          { id: "n_main", floor_id: uploadedFloor.id, kind: "main_entrance", px: [80, 500] },
          { id: "n_j1", floor_id: uploadedFloor.id, kind: "corridor_junction", px: [210, 500] },
          { id: "n_d101", floor_id: uploadedFloor.id, kind: "room_door", room_id: "rm_101", px: [210, 440] },
          { id: "n_d102", floor_id: uploadedFloor.id, kind: "room_door", room_id: "rm_102", px: [550, 440] },
        ],
        edges: [
          { id: "e_1", from_node_id: "n_main", to_node_id: "n_j1" },
          { id: "e_2", from_node_id: "n_j1", to_node_id: "n_d101" },
          // n_d102 intentionally left disconnected!
        ],
      },
    };

    const draftRes1 = await app.request(
      `/api/v1/buildings/${building.id}/floors/${uploadedFloor.id}/draft`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(disconnectedPayload),
      },
    );
    expect(draftRes1.status).toBe(200);

    const pubFail = await app.request(
      `/api/v1/buildings/${building.id}/floors/${uploadedFloor.id}/publish`,
      { method: "POST" },
    );
    expect(pubFail.status).toBe(422);
    const failJson = (await pubFail.json()) as { validation: { unreachable_room_ids: string[] } };
    expect(failJson.validation.unreachable_room_ids).toContain("rm_102");

    // Connect n_d102 via corridor junction and publish!
    const connectedPayload = {
      ...disconnectedPayload,
      navigation_graph: {
        nodes: [
          ...disconnectedPayload.navigation_graph.nodes,
          { id: "n_j2", floor_id: uploadedFloor.id, kind: "corridor_junction", px: [550, 500] },
          { id: "n_stairs", floor_id: uploadedFloor.id, kind: "stairs_emergency", px: [850, 500] },
        ],
        edges: [
          ...disconnectedPayload.navigation_graph.edges,
          { id: "e_3", from_node_id: "n_j1", to_node_id: "n_j2" },
          { id: "e_4", from_node_id: "n_j2", to_node_id: "n_d102" },
          { id: "e_5", from_node_id: "n_j2", to_node_id: "n_stairs" },
        ],
      },
    };

    const draftRes2 = await app.request(
      `/api/v1/buildings/${building.id}/floors/${uploadedFloor.id}/draft`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(connectedPayload),
      },
    );
    expect(draftRes2.status).toBe(200);

    const pubOk = await app.request(
      `/api/v1/buildings/${building.id}/floors/${uploadedFloor.id}/publish`,
      { method: "POST" },
    );
    expect(pubOk.status).toBe(200);
    const { floor: pubFloor } = (await pubOk.json()) as { floor: { status: string } };
    expect(pubFloor.status).toBe("published");

    // Check public bundle payload size (< 80 KB)
    const bundleRes = await app.request(`/api/v1/public/buildings/${building.slug}/bundle`);
    expect(bundleRes.status).toBe(200);
    const bundleText = await bundleRes.text();
    expect(Buffer.byteLength(bundleText, "utf8")).toBeLessThan(80 * 1024);
    const bundleData = JSON.parse(bundleText) as { floors: Array<{ id: string }> };
    expect(bundleData.floors).toHaveLength(1);
  });
});
