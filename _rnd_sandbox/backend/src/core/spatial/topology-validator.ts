import {
  closeAndOrientCcwRing,
  localMetersToWgs84,
  pixelToLocalMeters,
  signedPolygonArea,
} from "./projection.js";
import {
  Building,
  FloorDraft,
  GraphEdge,
  GraphNode,
  Point2D,
  RoomDraft,
  ValidationIssue,
} from "./schemas.js";
import { buildFloorGeoJson, projectPointToSegment } from "./wall-extrusion.js";

function ccwOrient(a: Point2D, b: Point2D, c: Point2D): number {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function onSegment(a: Point2D, b: Point2D, p: Point2D): boolean {
  return (
    p[0] >= Math.min(a[0], b[0]) - 1e-7 &&
    p[0] <= Math.max(a[0], b[0]) + 1e-7 &&
    p[1] >= Math.min(a[1], b[1]) - 1e-7 &&
    p[1] <= Math.max(a[1], b[1]) + 1e-7
  );
}

function segmentsIntersect(a1: Point2D, a2: Point2D, b1: Point2D, b2: Point2D): boolean {
  const o1 = ccwOrient(a1, a2, b1);
  const o2 = ccwOrient(a1, a2, b2);
  const o3 = ccwOrient(b1, b2, a1);
  const o4 = ccwOrient(b1, b2, a2);

  if ((o1 > 1e-7 && o2 < -1e-7 || o1 < -1e-7 && o2 > 1e-7) &&
      (o3 > 1e-7 && o4 < -1e-7 || o3 < -1e-7 && o4 > 1e-7)) {
    return true;
  }
  if (Math.abs(o1) <= 1e-7 && onSegment(a1, a2, b1)) return true;
  if (Math.abs(o2) <= 1e-7 && onSegment(a1, a2, b2)) return true;
  if (Math.abs(o3) <= 1e-7 && onSegment(b1, b2, a1)) return true;
  if (Math.abs(o4) <= 1e-7 && onSegment(b1, b2, a2)) return true;
  return false;
}

export function hasSelfIntersection(closedRing: Point2D[]): boolean {
  const n = closedRing.length - 1; // number of edges
  if (n < 3) return true;
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      // Adjacent edges naturally share one endpoint.
      if (j === i + 1 || (i === 0 && j === n - 1)) continue;
      if (segmentsIntersect(closedRing[i], closedRing[i + 1], closedRing[j], closedRing[j + 1])) {
        return true;
      }
    }
  }
  return false;
}

export interface OtherFloorNodeLookup {
  nodeId: string;
  floorId: string;
}

export function recomputeAndValidateFloor(
  building: Building,
  floor: FloorDraft,
  buildingNodesLookup?: Map<string, string>, // nodeId -> floorId across building
): FloorDraft {
  const blocking: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const calibration = floor.calibration;

  if (!calibration) {
    blocking.push({
      code: "CALIBRATION_MISSING",
      message: "Floor scale calibration is required before publishing.",
      target_id: null,
    });
  } else if (
    calibration.pixel_distance < 20 ||
    calibration.meters_per_pixel < 0.001 ||
    calibration.meters_per_pixel > 1.0
  ) {
    blocking.push({
      code: "CALIBRATION_INVALID",
      message: "Calibration scale is out of valid physical bounds.",
      target_id: null,
    });
  }

  const rooms: RoomDraft[] = floor.rooms.map((r) => {
    const polyM = calibration
      ? closeAndOrientCcwRing(r.polygon_px.map((px) => pixelToLocalMeters(px, calibration)))
      : closeAndOrientCcwRing(r.polygon_local_m);
    const lowConf = r.confidence < 0.75;
    const missingName = !r.name || r.name.trim().length === 0;
    return {
      ...r,
      polygon_local_m: polyM,
      height_m: r.height_m || building.default_wall_height_m,
      needs_human_review: r.needs_human_review || lowConf || missingName,
    };
  });

  const nodes: GraphNode[] = floor.navigation_graph.nodes.map((n) => {
    let xM = n.x_m;
    let yM = n.y_m;
    let lng = n.lng;
    let lat = n.lat;
    if (calibration) {
      [xM, yM] = pixelToLocalMeters(n.px, calibration);
      [lng, lat] = localMetersToWgs84(
        [xM, yM],
        building.origin_lng,
        building.origin_lat,
        building.north_bearing_deg,
      );
    }
    const isStairs = n.kind === "stairs_regular" || n.kind === "stairs_emergency";
    const isElevator = n.kind === "elevator";
    const mergedVerticalIds = Array.from(
      new Set([
        ...(n.connected_floor_node_id ? [n.connected_floor_node_id] : []),
        ...n.connected_floor_node_ids,
      ]),
    );
    return {
      ...n,
      floor_id: floor.id,
      x_m: Number(xM.toFixed(4)),
      y_m: Number(yM.toFixed(4)),
      lng: Number(lng.toFixed(8)),
      lat: Number(lat.toFixed(8)),
      accessible_wheelchair: isStairs ? false : n.accessible_wheelchair,
      usable_in_emergency: isElevator ? false : n.usable_in_emergency,
      connected_floor_node_id: mergedVerticalIds[0] ?? null,
      connected_floor_node_ids: mergedVerticalIds,
    };
  });

  const nodeById = new Map<string, GraphNode>();
  for (const n of nodes) {
    if (nodeById.has(n.id)) {
      blocking.push({
        code: "DUPLICATE_NODE_ID",
        message: `Duplicate graph node ID ${n.id}.`,
        target_id: n.id,
      });
    }
    nodeById.set(n.id, n);
    if (n.confidence < 0.75) {
      warnings.push({
        code: "LOW_CONFIDENCE_NODE",
        message: `Node ${n.id} (${n.kind}) has low AI confidence (${n.confidence.toFixed(2)}).`,
        target_id: n.id,
      });
    }
    for (const targetVertId of n.connected_floor_node_ids) {
      if (targetVertId === n.id || nodeById.has(targetVertId)) {
        blocking.push({
          code: "VERTICAL_LINK_SAME_FLOOR",
          message: `Vertical link ${targetVertId} on node ${n.id} cannot point to the same floor.`,
          target_id: n.id,
        });
      } else if (buildingNodesLookup) {
        const otherFloorId = buildingNodesLookup.get(targetVertId);
        if (!otherFloorId || otherFloorId === floor.id) {
          blocking.push({
            code: "VERTICAL_LINK_NOT_FOUND",
            message: `Vertical link ${targetVertId} on node ${n.id} does not exist on another floor.`,
            target_id: n.id,
          });
        }
      }
    }
  }

  // Validate room polygons and door attachments.
  const roomById = new Map<string, RoomDraft>();
  for (const r of rooms) {
    roomById.set(r.id, r);
    if (!r.name || r.name.trim().length === 0) {
      warnings.push({
        code: "ROOM_MISSING_LABEL",
        message: `Room ${r.id} has no human-readable label.`,
        target_id: r.id,
      });
    }
    if (r.confidence < 0.75) {
      warnings.push({
        code: "LOW_CONFIDENCE_ROOM",
        message: `Room ${r.id} has low AI confidence (${r.confidence.toFixed(2)}).`,
        target_id: r.id,
      });
    }
    if (calibration) {
      if (r.polygon_local_m.length < 4) {
        blocking.push({
          code: "POLYGON_TOO_FEW_VERTICES",
          message: `Room ${r.id} must have at least 3 distinct corners.`,
          target_id: r.id,
        });
        continue;
      }
      const areaM2 = Math.abs(signedPolygonArea(r.polygon_local_m));
      if (areaM2 < 1.0) {
        blocking.push({
          code: "POLYGON_AREA_TOO_SMALL",
          message: `Room ${r.id} area (${areaM2.toFixed(2)} m2) is smaller than 1.0 m2.`,
          target_id: r.id,
        });
      }
      if (hasSelfIntersection(r.polygon_local_m)) {
        blocking.push({
          code: "POLYGON_SELF_INTERSECTING",
          message: `Room ${r.id} polygon has self-intersecting wall segments.`,
          target_id: r.id,
        });
      }
    }
  }

  // Recompute edge distances & enforce emergency/accessibility flags.
  const adjacency = new Map<string, string[]>();
  for (const n of nodes) adjacency.set(n.id, []);

  const edges: GraphEdge[] = floor.navigation_graph.edges.map((e) => {
    const u = nodeById.get(e.from_node_id);
    const v = nodeById.get(e.to_node_id);
    if (!u || !v) {
      blocking.push({
        code: "EDGE_INVALID_REF",
        message: `Edge ${e.id} references non-existent endpoint (${e.from_node_id} -> ${e.to_node_id}).`,
        target_id: e.id,
      });
      return e;
    }
    if (u.id === v.id) {
      blocking.push({
        code: "EDGE_SELF_LOOP",
        message: `Edge ${e.id} cannot connect node ${u.id} to itself.`,
        target_id: e.id,
      });
      return e;
    }
    adjacency.get(u.id)!.push(v.id);
    if (e.bidirectional) {
      adjacency.get(v.id)!.push(u.id);
    }
    const distM = calibration ? Math.hypot(v.x_m - u.x_m, v.y_m - u.y_m) : e.distance_m;
    return {
      ...e,
      distance_m: Number(distM.toFixed(3)),
      accessible_wheelchair: e.accessible_wheelchair && u.accessible_wheelchair && v.accessible_wheelchair,
      usable_in_emergency: e.usable_in_emergency && u.usable_in_emergency && v.usable_in_emergency,
    };
  });

  // Check every navigable room has at least one room_door within 0.75m of its perimeter.
  if (calibration) {
    for (const r of rooms) {
      if (!r.is_navigable) continue;
      const candidateDoors = nodes.filter((n) => n.kind === "room_door" && n.room_id === r.id);
      if (candidateDoors.length === 0) {
        blocking.push({
          code: "ROOM_MISSING_DOOR",
          message: `Navigable room ${r.name ?? r.id} has no attached room_door node.`,
          target_id: r.id,
        });
        continue;
      }
      const hasBoundaryDoor = candidateDoors.some((door) => {
        if (r.polygon_local_m.length < 4) return false;
        let minDist = Infinity;
        for (let i = 0; i < r.polygon_local_m.length - 1; i++) {
          const proj = projectPointToSegment(
            [door.x_m, door.y_m],
            r.polygon_local_m[i],
            r.polygon_local_m[i + 1],
          );
          if (proj.distM < minDist) minDist = proj.distM;
        }
        return minDist <= 0.75;
      });
      if (!hasBoundaryDoor) {
        blocking.push({
          code: "DOOR_DETACHED_FROM_WALL",
          message: `Door for room ${r.name ?? r.id} is farther than 0.75 m from its room walls.`,
          target_id: r.id,
        });
      }
    }
  }

  if (rooms.length === 0) {
    blocking.push({
      code: "NO_ROOMS_DEFINED",
      message: "At least one room polygon is required before publishing.",
      target_id: null,
    });
  }

  const hasEmergencyExitOrStairs = nodes.some(
    (n) => n.kind === "stairs_emergency" || n.kind === "emergency_exit" || n.kind === "main_entrance",
  );
  if (!hasEmergencyExitOrStairs) {
    warnings.push({
      code: "MISSING_EMERGENCY_EGRESS",
      message: "Floor has no stairs_emergency, emergency_exit, or main_entrance node marked yet.",
      target_id: null,
    });
  }

  // BFS graph reachability from floor entry roots.
  const entryRoots = nodes.filter(
    (n) =>
      n.kind === "main_entrance" ||
      n.kind === "elevator" ||
      n.kind === "stairs_regular" ||
      n.kind === "stairs_emergency",
  );

  const unreachableRoomIds: string[] = [];
  const isolatedNodeIds: string[] = [];

  if (nodes.length > 0 && entryRoots.length === 0) {
    blocking.push({
      code: "FLOOR_MISSING_ENTRY_NODE",
      message:
        "Floor requires at least one main_entrance, elevator, or stairs node as navigation root.",
      target_id: null,
    });
  } else if (entryRoots.length > 0) {
    const visited = new Set<string>();
    const queue: string[] = [entryRoots[0].id];
    visited.add(entryRoots[0].id);

    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const nxt of adjacency.get(curr) ?? []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }

    for (const n of nodes) {
      if (!visited.has(n.id)) {
        isolatedNodeIds.push(n.id);
        blocking.push({
          code: "NODE_ISOLATED",
          message: `Node ${n.label ?? n.id} (${n.kind}) is disconnected from the main corridor graph.`,
          target_id: n.id,
        });
      }
    }

    for (const r of rooms) {
      if (!r.is_navigable) continue;
      const roomDoors = nodes.filter((n) => n.kind === "room_door" && n.room_id === r.id);
      if (roomDoors.length > 0 && !roomDoors.some((d) => visited.has(d.id))) {
        unreachableRoomIds.push(r.id);
        blocking.push({
          code: "ROOM_UNREACHABLE",
          message: `Room ${r.name ?? r.id} cannot be reached by A* from the floor entry point.`,
          target_id: r.id,
        });
      }
    }
  }

  const geojson = calibration
    ? buildFloorGeoJson(building, rooms, nodes)
    : { type: "FeatureCollection" as const, features: [] };

  return {
    ...floor,
    rooms,
    navigation_graph: { nodes, edges },
    geojson,
    validation: {
      is_publishable: blocking.length === 0,
      blocking_errors: blocking,
      review_warnings: warnings,
      unreachable_room_ids: unreachableRoomIds,
      isolated_node_ids: isolatedNodeIds,
    },
  };
}
