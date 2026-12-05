import { closeAndOrientCcwRing, localMetersToWgs84 } from "./projection.js";
import {
  Building,
  GeoJsonFeatureCollection,
  GeoJsonPolygonFeature,
  GraphNode,
  Point2D,
  RoomDraft,
} from "./schemas.js";

export interface SegmentProjection {
  distM: number;
  t: number; // parameter along AB in [0, 1]
  projected: Point2D;
}

export function projectPointToSegment(p: Point2D, a: Point2D, b: Point2D): SegmentProjection {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-9) {
    return { distM: Math.hypot(p[0] - a[0], p[1] - a[1]), t: 0, projected: [a[0], a[1]] };
  }
  const rawT = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / lenSq;
  const t = Math.max(0, Math.min(1, rawT));
  const proj: Point2D = [a[0] + t * dx, a[1] + t * dy];
  return { distM: Math.hypot(p[0] - proj[0], p[1] - proj[1]), t, projected: proj };
}

function makeThinStripPolygonM(pStart: Point2D, pEnd: Point2D, thicknessM: number): Point2D[] {
  const dx = pEnd[0] - pStart[0];
  const dy = pEnd[1] - pStart[1];
  const len = Math.hypot(dx, dy);
  if (len < 1e-4) return [];
  const half = thicknessM / 2;
  const nx = (-dy / len) * half;
  const ny = (dx / len) * half;
  return closeAndOrientCcwRing([
    [pStart[0] + nx, pStart[1] + ny],
    [pEnd[0] + nx, pEnd[1] + ny],
    [pEnd[0] - nx, pEnd[1] - ny],
    [pStart[0] - nx, pStart[1] - ny],
  ]);
}

function mergeIntervals(intervals: Array<[number, number]>): Array<[number, number]> {
  if (intervals.length === 0) return [];
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = sorted[i];
    if (curr[0] <= prev[1] + 1e-4) {
      prev[1] = Math.max(prev[1], curr[1]);
    } else {
      merged.push([curr[0], curr[1]]);
    }
  }
  return merged;
}

export function buildFloorGeoJson(
  building: Building,
  rooms: RoomDraft[],
  nodes: GraphNode[],
  wallThicknessM = 0.15,
): GeoJsonFeatureCollection {
  const features: GeoJsonPolygonFeature[] = [];
  const toWgs = (pt: Point2D) =>
    localMetersToWgs84(pt, building.origin_lng, building.origin_lat, building.north_bearing_deg);

  const doorsByRoom = new Map<string, GraphNode[]>();
  for (const n of nodes) {
    if (n.kind === "room_door" && n.room_id) {
      const list = doorsByRoom.get(n.room_id) ?? [];
      list.push(n);
      doorsByRoom.set(n.room_id, list);
    }
  }

  for (const room of rooms) {
    const ringM = closeAndOrientCcwRing(room.polygon_local_m);
    if (ringM.length < 4) continue;

    features.push({
      type: "Feature",
      id: `floor_${room.id}`,
      properties: {
        feature_kind: "room_floor",
        room_id: room.id,
        code: room.code,
        label: room.name ?? room.code ?? room.id,
        category: room.category,
        base_height: room.base_height_m,
        height: Number((room.base_height_m + 0.05).toFixed(3)),
      },
      geometry: {
        type: "Polygon",
        coordinates: [ringM.map(toWgs)],
      },
    });

    const roomDoors = doorsByRoom.get(room.id) ?? [];
    // Map each door to its closest wall edge index if within 0.75m.
    const cutsByEdge = new Map<number, Array<{ interval: [number, number]; door: GraphNode }>>();
    for (const door of roomDoors) {
      let bestEdge = -1;
      let bestProj: SegmentProjection | null = null;
      for (let i = 0; i < ringM.length - 1; i++) {
        const proj = projectPointToSegment([door.x_m, door.y_m], ringM[i], ringM[i + 1]);
        if (!bestProj || proj.distM < bestProj.distM) {
          bestProj = proj;
          bestEdge = i;
        }
      }
      if (bestProj && bestProj.distM <= 0.75 && bestEdge >= 0) {
        const a = ringM[bestEdge];
        const b = ringM[bestEdge + 1];
        const segLen = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (segLen > 0.1) {
          const doorW = door.door_width_m ?? building.default_door_width_m;
          const halfT = Math.min(0.48, doorW / 2 / segLen);
          const tStart = Math.max(0, bestProj.t - halfT);
          const tEnd = Math.min(1, bestProj.t + halfT);
          const arr = cutsByEdge.get(bestEdge) ?? [];
          arr.push({ interval: [tStart, tEnd], door });
          cutsByEdge.set(bestEdge, arr);
        }
      }
    }

    let wallCounter = 0;
    for (let i = 0; i < ringM.length - 1; i++) {
      const a = ringM[i];
      const b = ringM[i + 1];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const segLen = Math.hypot(dx, dy);
      if (segLen < 0.05) continue;

      const edgeCuts = cutsByEdge.get(i) ?? [];
      for (const cut of edgeCuts) {
        const [t0, t1] = cut.interval;
        const dStart: Point2D = [a[0] + t0 * dx, a[1] + t0 * dy];
        const dEnd: Point2D = [a[0] + t1 * dx, a[1] + t1 * dy];
        const doorPolyM = makeThinStripPolygonM(dStart, dEnd, wallThicknessM * 1.1);
        if (doorPolyM.length >= 4) {
          features.push({
            type: "Feature",
            id: `door_${cut.door.id}`,
            properties: {
              feature_kind: "door_opening",
              node_id: cut.door.id,
              room_id: room.id,
              base_height: room.base_height_m,
              height: Number((room.base_height_m + 0.06).toFixed(3)),
            },
            geometry: {
              type: "Polygon",
              coordinates: [doorPolyM.map(toWgs)],
            },
          });
        }
      }

      const mergedCuts = mergeIntervals(edgeCuts.map((c) => c.interval));
      const solidIntervals: Array<[number, number]> = [];
      let cursor = 0;
      for (const [c0, c1] of mergedCuts) {
        if (c0 - cursor > 1e-3) solidIntervals.push([cursor, c0]);
        cursor = Math.max(cursor, c1);
      }
      if (1 - cursor > 1e-3) solidIntervals.push([cursor, 1]);

      for (const [s0, s1] of solidIntervals) {
        if ((s1 - s0) * segLen < 0.05) continue;
        const wStart: Point2D = [a[0] + s0 * dx, a[1] + s0 * dy];
        const wEnd: Point2D = [a[0] + s1 * dx, a[1] + s1 * dy];
        const wallPolyM = makeThinStripPolygonM(wStart, wEnd, wallThicknessM);
        if (wallPolyM.length >= 4) {
          wallCounter += 1;
          features.push({
            type: "Feature",
            id: `wall_${room.id}_${wallCounter}`,
            properties: {
              feature_kind: "wall_segment",
              room_id: room.id,
              base_height: room.base_height_m,
              height: room.height_m,
            },
            geometry: {
              type: "Polygon",
              coordinates: [wallPolyM.map(toWgs)],
            },
          });
        }
      }
    }
  }

  return { type: "FeatureCollection", features };
}
