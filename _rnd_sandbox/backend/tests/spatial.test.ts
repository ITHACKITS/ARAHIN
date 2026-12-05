import { describe, expect, it } from "vitest";
import {
  computeCalibration,
  localMetersToPixel,
  localMetersToWgs84,
  pixelToLocalMeters,
  wgs84ToLocalMeters,
} from "../src/core/spatial/projection.js";
import { BuildingSchema, FloorDraftSchema } from "../src/core/spatial/schemas.js";
import { recomputeAndValidateFloor } from "../src/core/spatial/topology-validator.js";

describe("Spatial Projection & Calibration", () => {
  it("converts pixels <-> local meters <-> WGS84 accurately within <0.01 px and <0.05 m per 100m", () => {
    const cal = computeCalibration({
      point_a_px: [100, 500],
      point_b_px: [900, 500],
      real_distance_m: 80, // 800 px = 80m -> 0.1 m/px
    });
    expect(cal.meters_per_pixel).toBeCloseTo(0.1, 6);

    const pTest: [number, number] = [250, 320];
    const mLocal = pixelToLocalMeters(pTest, cal);
    // X: (250-500)*0.1 = -25m, Y: (500-320)*0.1 = +18m (flipped image Y)
    expect(mLocal[0]).toBeCloseTo(-25, 5);
    expect(mLocal[1]).toBeCloseTo(18, 5);

    const wgs = localMetersToWgs84(mLocal, 107.6107, -6.8915, 22.5);
    const mBack = wgs84ToLocalMeters(wgs, 107.6107, -6.8915, 22.5);
    expect(Math.hypot(mBack[0] - mLocal[0], mBack[1] - mLocal[1])).toBeLessThan(0.005);

    const pxBack = localMetersToPixel(mBack, cal);
    expect(Math.hypot(pxBack[0] - pTest[0], pxBack[1] - pTest[1])).toBeLessThan(0.01);

    // Check 100m calibration span distance accuracy via WGS84 inverse
    const wgsA = localMetersToWgs84([-50, 0], 107.6107, -6.8915, 15);
    const wgsB = localMetersToWgs84([50, 0], 107.6107, -6.8915, 15);
    const mA = wgs84ToLocalMeters(wgsA, 107.6107, -6.8915, 15);
    const mB = wgs84ToLocalMeters(wgsB, 107.6107, -6.8915, 15);
    expect(Math.abs(Math.hypot(mB[0] - mA[0], mB[1] - mA[1]) - 100)).toBeLessThan(0.05);
  });

  it("rejects calibration points closer than 20 pixels", () => {
    expect(() =>
      computeCalibration({
        point_a_px: [500, 500],
        point_b_px: [510, 505],
        real_distance_m: 5,
      }),
    ).toThrow(/20 pixels/);
  });
});

describe("3D Wall Extrusion with Door Cutouts & Topology Validator", () => {
  const building = BuildingSchema.parse({
    id: "bld_test",
    slug: "tower-sains",
    name: "Tower Sains",
    origin_lng: 107.6107,
    origin_lat: -6.8915,
    north_bearing_deg: 0,
  });

  const cal = computeCalibration({
    point_a_px: [100, 500],
    point_b_px: [900, 500],
    real_distance_m: 40, // 0.05 m/px
  });

  it("cuts door openings into 3D wall segments, locks elevator emergency=false, and passes connected BFS", () => {
    const rawFloor = FloorDraftSchema.parse({
      id: "fl_1",
      building_id: "bld_test",
      floor_number: 1,
      floor_label: "Lantai 1",
      status: "draft_review",
      canvas: {
        width_px: 1000,
        height_px: 1000,
        letterbox_pad_x_px: 0,
        letterbox_pad_y_px: 0,
        effective_width_px: 1000,
        effective_height_px: 1000,
        image_url: "/img.png",
      },
      calibration: cal,
      rooms: [
        {
          id: "rm_101",
          code: "101",
          name: "Ruang 101",
          category: "classroom",
          polygon_px: [
            [200, 300],
            [400, 300],
            [400, 460],
            [200, 460],
          ],
          confidence: 0.95,
        },
      ],
      navigation_graph: {
        nodes: [
          {
            id: "n_entry",
            floor_id: "fl_1",
            kind: "main_entrance",
            label: "Pintu Utama",
            px: [100, 500],
          },
          {
            id: "n_junc",
            floor_id: "fl_1",
            kind: "corridor_junction",
            px: [300, 500],
          },
          {
            id: "n_door_101",
            floor_id: "fl_1",
            kind: "room_door",
            room_id: "rm_101",
            px: [300, 460], // sits right on bottom wall y=460 of rm_101
            door_width_m: 1.0,
          },
          {
            id: "n_lift",
            floor_id: "fl_1",
            kind: "elevator",
            px: [500, 500],
            usable_in_emergency: true, // validator must force this to false!
          },
        ],
        edges: [
          { id: "e1", from_node_id: "n_entry", to_node_id: "n_junc" },
          { id: "e2", from_node_id: "n_junc", to_node_id: "n_door_101" },
          { id: "e3", from_node_id: "n_junc", to_node_id: "n_lift" },
        ],
      },
    });

    const validated = recomputeAndValidateFloor(building, rawFloor);
    expect(validated.validation.is_publishable).toBe(true);
    expect(validated.validation.blocking_errors).toHaveLength(0);

    // Check elevator safety rule
    const liftNode = validated.navigation_graph.nodes.find((n) => n.id === "n_lift")!;
    const liftEdge = validated.navigation_graph.edges.find((e) => e.id === "e3")!;
    expect(liftNode.usable_in_emergency).toBe(false);
    expect(liftEdge.usable_in_emergency).toBe(false);
    expect(liftEdge.distance_m).toBeCloseTo(10, 2); // 200 px * 0.05 m/px = 10 m

    // Check 3D GeoJSON features: 1 room_floor + 1 door_opening + 5 wall_segments (bottom wall split in 2 + 3 uncut walls)
    const kinds = validated.geojson.features.map((f) => f.properties.feature_kind);
    expect(kinds.filter((k) => k === "room_floor")).toHaveLength(1);
    expect(kinds.filter((k) => k === "door_opening")).toHaveLength(1);
    expect(kinds.filter((k) => k === "wall_segment")).toHaveLength(5);
  });

  it("detects unreachable rooms via BFS and rejects self-intersecting bow-tie polygons", () => {
    const badFloor = FloorDraftSchema.parse({
      id: "fl_bad",
      building_id: "bld_test",
      floor_number: 2,
      floor_label: "Lantai 2",
      status: "draft_review",
      canvas: {
        width_px: 1000,
        height_px: 1000,
        letterbox_pad_x_px: 0,
        letterbox_pad_y_px: 0,
        effective_width_px: 1000,
        effective_height_px: 1000,
        image_url: "/img.png",
      },
      calibration: cal,
      rooms: [
        {
          id: "rm_bowtie",
          name: "Bowtie Invalid",
          polygon_px: [
            [200, 200],
            [400, 400],
            [400, 200],
            [200, 400], // crosses itself
          ],
        },
        {
          id: "rm_isolated",
          name: "Ruang Terputus",
          polygon_px: [
            [600, 200],
            [800, 200],
            [800, 360],
            [600, 360],
          ],
        },
      ],
      navigation_graph: {
        nodes: [
          { id: "n_stairs", floor_id: "fl_bad", kind: "stairs_emergency", px: [100, 500] },
          {
            id: "n_door_iso",
            floor_id: "fl_bad",
            kind: "room_door",
            room_id: "rm_isolated",
            px: [700, 360],
          },
        ],
        edges: [], // No edge connecting n_stairs to n_door_iso!
      },
    });

    const res = recomputeAndValidateFloor(building, badFloor);
    expect(res.validation.is_publishable).toBe(false);
    expect(res.validation.unreachable_room_ids).toContain("rm_isolated");
    const errorCodes = res.validation.blocking_errors.map((e) => e.code);
    expect(errorCodes).toContain("POLYGON_SELF_INTERSECTING");
    expect(errorCodes).toContain("ROOM_MISSING_DOOR");
    expect(errorCodes).toContain("ROOM_UNREACHABLE");
  });
});
