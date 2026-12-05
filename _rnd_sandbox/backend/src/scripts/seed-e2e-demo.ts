import fs from "node:fs/promises";
import path from "node:path";

const API = process.env.BACKEND_URL ?? "http://localhost:8088";
const SAMPLES = path.resolve(process.cwd(), "../samples");

async function main() {
  process.env.NO_PROXY = "localhost,127.0.0.1";

  const bRes = await fetch(`${API}/api/v1/buildings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Tower Sains ITB",
      slug: "tower-sains-itb",
      origin_lng: 107.6107,
      origin_lat: -6.8915,
      north_bearing_deg: 0,
    }),
  });
  const { building } = (await bRes.json()) as { building: { id: string; slug: string } };

  // Upload Lantai 1 & Lantai 4
  const lt1Buf = await fs.readFile(`${SAMPLES}/tower-sains-lt1.png`);
  const f1Form = new FormData();
  f1Form.append("file", new File([lt1Buf], "tower-sains-lt1.png", { type: "image/png" }));
  f1Form.append("floor_number", "1");
  f1Form.append("floor_label", "Lantai 1");
  const fl1Res = await fetch(`${API}/api/v1/buildings/${building.id}/floors/upload`, {
    method: "POST",
    body: f1Form,
  });
  const { floor: fl1 } = (await fl1Res.json()) as { floor: { id: string } };

  const lt4Buf = await fs.readFile(`${SAMPLES}/tower-sains-lt4.png`);
  const f4Form = new FormData();
  f4Form.append("file", new File([lt4Buf], "tower-sains-lt4.png", { type: "image/png" }));
  f4Form.append("floor_number", "4");
  f4Form.append("floor_label", "Lantai 4");
  const fl4Res = await fetch(`${API}/api/v1/buildings/${building.id}/floors/upload`, {
    method: "POST",
    body: f4Form,
  });
  const { floor: fl4 } = (await fl4Res.json()) as { floor: { id: string } };

  // Calibrate both floors: 800 px = 40 m (0.05 m/px)
  for (const fid of [fl1.id, fl4.id]) {
    await fetch(`${API}/api/v1/buildings/${building.id}/floors/${fid}/calibration`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ point_a_px: [100, 500], point_b_px: [900, 500], real_distance_m: 40 }),
    });
  }

  // First save Lantai 4 nodes so cross-floor lookup knows fl4_lift_west & fl4_stairs_em
  await fetch(`${API}/api/v1/buildings/${building.id}/floors/${fl4.id}/draft`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      rooms: [
        {
          id: "rm_401",
          code: "R-401",
          name: "Lab Komputer",
          category: "classroom",
          polygon_px: [[67, 208], [383, 208], [383, 450], [67, 450]],
        },
        {
          id: "rm_402",
          code: "R-402",
          name: "Ruang Kelas 402",
          category: "classroom",
          polygon_px: [[383, 208], [700, 208], [700, 450], [383, 450]],
        },
        {
          id: "rm_403",
          code: "R-403",
          name: "Ruang Dosen",
          category: "office",
          polygon_px: [[67, 550], [600, 550], [600, 792], [67, 792]],
        },
        {
          id: "rm_404",
          code: "R-404",
          name: "Toilet",
          category: "restroom",
          polygon_px: [[600, 550], [933, 550], [933, 792], [600, 792]],
        },
      ],
      navigation_graph: {
        nodes: [
          { id: "fl4_j1", floor_id: fl4.id, kind: "corridor_junction", px: [225, 500] },
          { id: "fl4_j2", floor_id: fl4.id, kind: "corridor_junction", px: [333, 500] },
          { id: "fl4_j3", floor_id: fl4.id, kind: "corridor_junction", px: [542, 500] },
          { id: "fl4_j4", floor_id: fl4.id, kind: "corridor_junction", px: [754, 500] },
          { id: "fl4_j5", floor_id: fl4.id, kind: "corridor_junction", px: [767, 500] },
          { id: "fl4_j6", floor_id: fl4.id, kind: "corridor_junction", px: [871, 500] },
          { id: "fl4_d401", floor_id: fl4.id, kind: "room_door", room_id: "rm_401", px: [225, 450] },
          { id: "fl4_d402", floor_id: fl4.id, kind: "room_door", room_id: "rm_402", px: [542, 450] },
          { id: "fl4_d403", floor_id: fl4.id, kind: "room_door", room_id: "rm_403", px: [333, 550] },
          { id: "fl4_d404", floor_id: fl4.id, kind: "room_door", room_id: "rm_404", px: [767, 550] },
          { id: "fl4_lift_west", floor_id: fl4.id, kind: "elevator", label: "Lift Barat Lt 4", px: [754, 450] },
          { id: "fl4_stairs_em", floor_id: fl4.id, kind: "stairs_emergency", label: "Tangga Darurat Lt 4", px: [871, 450] },
        ],
        edges: [
          { id: "f4e1", from_node_id: "fl4_j1", to_node_id: "fl4_j2" },
          { id: "f4e2", from_node_id: "fl4_j2", to_node_id: "fl4_j3" },
          { id: "f4e3", from_node_id: "fl4_j3", to_node_id: "fl4_j4" },
          { id: "f4e4", from_node_id: "fl4_j4", to_node_id: "fl4_j5" },
          { id: "f4e5", from_node_id: "fl4_j5", to_node_id: "fl4_j6" },
          { id: "f4e6", from_node_id: "fl4_j1", to_node_id: "fl4_d401" },
          { id: "f4e7", from_node_id: "fl4_j3", to_node_id: "fl4_d402" },
          { id: "f4e8", from_node_id: "fl4_j2", to_node_id: "fl4_d403" },
          { id: "f4e9", from_node_id: "fl4_j5", to_node_id: "fl4_d404" },
          { id: "f4e10", from_node_id: "fl4_j4", to_node_id: "fl4_lift_west" },
          { id: "f4e11", from_node_id: "fl4_j6", to_node_id: "fl4_stairs_em" },
        ],
      },
    }),
  });

  // Save Lantai 1 linked vertically to Lantai 4!
  await fetch(`${API}/api/v1/buildings/${building.id}/floors/${fl1.id}/draft`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      rooms: [
        {
          id: "rm_101",
          code: "R-101",
          name: "Lobby Informasi",
          category: "lobby",
          polygon_px: [[67, 208], [350, 208], [350, 450], [67, 450]],
        },
        {
          id: "rm_102",
          code: "R-102",
          name: "Ruang Seminar",
          category: "classroom",
          polygon_px: [[350, 208], [700, 208], [700, 450], [350, 450]],
        },
        {
          id: "rm_103",
          code: "R-103",
          name: "Mushola",
          category: "prayer_room",
          polygon_px: [[67, 550], [467, 550], [467, 792], [67, 792]],
        },
        {
          id: "rm_104",
          code: "R-104",
          name: "Ruang Admin",
          category: "office",
          polygon_px: [[467, 550], [933, 550], [933, 792], [467, 792]],
        },
      ],
      navigation_graph: {
        nodes: [
          { id: "fl1_main", floor_id: fl1.id, kind: "main_entrance", label: "Pintu Utama", px: [67, 500] },
          { id: "fl1_j1", floor_id: fl1.id, kind: "corridor_junction", px: [212, 500] },
          { id: "fl1_j2", floor_id: fl1.id, kind: "corridor_junction", px: [267, 500] },
          { id: "fl1_j3", floor_id: fl1.id, kind: "corridor_junction", px: [525, 500] },
          { id: "fl1_j4", floor_id: fl1.id, kind: "corridor_junction", px: [696, 500] },
          { id: "fl1_j5", floor_id: fl1.id, kind: "corridor_junction", px: [754, 500] },
          { id: "fl1_j6", floor_id: fl1.id, kind: "corridor_junction", px: [871, 500] },
          { id: "fl1_d101", floor_id: fl1.id, kind: "room_door", room_id: "rm_101", px: [212, 450] },
          { id: "fl1_d102", floor_id: fl1.id, kind: "room_door", room_id: "rm_102", px: [525, 450] },
          { id: "fl1_d103", floor_id: fl1.id, kind: "room_door", room_id: "rm_103", px: [267, 550] },
          { id: "fl1_d104", floor_id: fl1.id, kind: "room_door", room_id: "rm_104", px: [696, 550] },
          {
            id: "fl1_lift_west",
            floor_id: fl1.id,
            kind: "elevator",
            label: "Lift Barat Lt 1",
            px: [754, 450],
            connected_floor_node_id: "fl4_lift_west",
            connected_floor_node_ids: ["fl4_lift_west"],
          },
          {
            id: "fl1_stairs_em",
            floor_id: fl1.id,
            kind: "stairs_emergency",
            label: "Tangga Darurat Lt 1",
            px: [871, 450],
            connected_floor_node_id: "fl4_stairs_em",
            connected_floor_node_ids: ["fl4_stairs_em"],
          },
        ],
        edges: [
          { id: "f1e1", from_node_id: "fl1_main", to_node_id: "fl1_j1" },
          { id: "f1e2", from_node_id: "fl1_j1", to_node_id: "fl1_j2" },
          { id: "f1e3", from_node_id: "fl1_j2", to_node_id: "fl1_j3" },
          { id: "f1e4", from_node_id: "fl1_j3", to_node_id: "fl1_j4" },
          { id: "f1e5", from_node_id: "fl1_j4", to_node_id: "fl1_j5" },
          { id: "f1e6", from_node_id: "fl1_j5", to_node_id: "fl1_j6" },
          { id: "f1e7", from_node_id: "fl1_j1", to_node_id: "fl1_d101" },
          { id: "f1e8", from_node_id: "fl1_j3", to_node_id: "fl1_d102" },
          { id: "f1e9", from_node_id: "fl1_j2", to_node_id: "fl1_d103" },
          { id: "f1e10", from_node_id: "fl1_j4", to_node_id: "fl1_d104" },
          { id: "f1e11", from_node_id: "fl1_j5", to_node_id: "fl1_lift_west" },
          { id: "f1e12", from_node_id: "fl1_j6", to_node_id: "fl1_stairs_em" },
        ],
      },
    }),
  });

  // Publish both floors!
  const p1 = await fetch(`${API}/api/v1/buildings/${building.id}/floors/${fl1.id}/publish`, {
    method: "POST",
  });
  const p4 = await fetch(`${API}/api/v1/buildings/${building.id}/floors/${fl4.id}/publish`, {
    method: "POST",
  });
  if (p1.status !== 200 || p4.status !== 200) {
    throw new Error(`Publish failed: p1=${p1.status}, p4=${p4.status}`);
  }

  const bundleRes = await fetch(`${API}/api/v1/public/buildings/${building.slug}/bundle`);
  const bundleText = await bundleRes.text();
  const bundleSizeKb = (Buffer.byteLength(bundleText, "utf8") / 1024).toFixed(2);
  const parsed = JSON.parse(bundleText) as { floors: Array<{ floor_label: string; geojson: { features: unknown[] } }> };
  console.log(
    `E2E Seed OK: slug=${building.slug} | floors=${parsed.floors.length} | bundleSize=${bundleSizeKb} KB | Lt1 GeoJSON features=${parsed.floors[0].geojson.features.length}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
