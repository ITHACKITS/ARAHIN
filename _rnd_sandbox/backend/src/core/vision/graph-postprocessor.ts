import { projectPointToSegment } from "../spatial/wall-extrusion.js";
import {
  CanvasMeta,
  GraphEdge,
  GraphNode,
  NavigationGraph,
  Point2D,
  RoomDraft,
  RoomDraftSchema,
} from "../spatial/schemas.js";
import { RawVisionExtraction } from "./provider.js";

const SNAP_CORRIDOR_PX = 12;
const DOOR_WALL_SNAP_PX = 28;
const MAX_CORRIDOR_ATTACH_PX = 95;

function clampToEffectiveCanvas(pt: Point2D, canvas: CanvasMeta): Point2D {
  const minX = canvas.letterbox_pad_x_px;
  const maxX = canvas.width_px - canvas.letterbox_pad_x_px;
  const minY = canvas.letterbox_pad_y_px;
  const maxY = canvas.height_px - canvas.letterbox_pad_y_px;
  return [
    Math.round(Math.max(minX, Math.min(maxX, pt[0])) * 10) / 10,
    Math.round(Math.max(minY, Math.min(maxY, pt[1])) * 10) / 10,
  ];
}

function segmentIntersectionPoint(
  a1: Point2D,
  a2: Point2D,
  b1: Point2D,
  b2: Point2D,
): Point2D | null {
  const dax = a2[0] - a1[0];
  const day = a2[1] - a1[1];
  const dbx = b2[0] - b1[0];
  const dby = b2[1] - b1[1];
  const denom = dax * dby - day * dbx;
  if (Math.abs(denom) < 1e-6) return null;
  const t = ((b1[0] - a1[0]) * dby - (b1[1] - a1[1]) * dbx) / denom;
  const u = ((b1[0] - a1[0]) * day - (b1[1] - a1[1]) * dax) / denom;
  if (t > 0.02 && t < 0.98 && u > 0.02 && u < 0.98) {
    return [a1[0] + t * dax, a1[1] + t * day];
  }
  return null;
}

export function postProcessVisionExtraction(
  floorId: string,
  raw: RawVisionExtraction,
  canvas: CanvasMeta,
): { rooms: RoomDraft[]; navigation_graph: NavigationGraph } {
  const tempRoomToId = new Map<string, string>();
  const rooms: RoomDraft[] = [];

  raw.rooms.forEach((rawRoom, idx) => {
    const cleanPoly = rawRoom.polygon_px.map((pt) => clampToEffectiveCanvas(pt, canvas));
    if (cleanPoly.length < 3) return;
    const roomId = `rm_${idx + 1}`;
    tempRoomToId.set(rawRoom.temp_id, roomId);
    rooms.push(
      RoomDraftSchema.parse({
        id: roomId,
        code: rawRoom.code?.trim() || null,
        name: rawRoom.name?.trim() || null,
        category: rawRoom.category,
        aliases: [],
        is_navigable: rawRoom.category !== "utility",
        polygon_px: cleanPoly,
        polygon_local_m: [],
        confidence: rawRoom.confidence,
        needs_human_review: rawRoom.confidence < 0.75 || !rawRoom.name,
      }),
    );
  });

  // 1. Collect raw corridor line segments and split proper crossings.
  let rawSegs: Array<[Point2D, Point2D, number]> = [];
  for (const c of raw.corridor_centerlines) {
    const pts = c.polyline_px.map((p) => clampToEffectiveCanvas(p, canvas));
    for (let i = 0; i < pts.length - 1; i++) {
      if (Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) >= 4) {
        rawSegs.push([pts[i], pts[i + 1], c.confidence]);
      }
    }
  }

  // Split crossing corridor segments once so T/X junctions share a vertex.
  const splitPointsBySeg = new Map<number, Point2D[]>();
  for (let i = 0; i < rawSegs.length; i++) {
    for (let j = i + 1; j < rawSegs.length; j++) {
      const hit = segmentIntersectionPoint(rawSegs[i][0], rawSegs[i][1], rawSegs[j][0], rawSegs[j][1]);
      if (hit) {
        const li = splitPointsBySeg.get(i) ?? [];
        li.push(hit);
        splitPointsBySeg.set(i, li);
        const lj = splitPointsBySeg.get(j) ?? [];
        lj.push(hit);
        splitPointsBySeg.set(j, lj);
      }
    }
  }

  const atomicSegs: Array<[Point2D, Point2D, number]> = [];
  rawSegs.forEach(([a, b, conf], idx) => {
    const mids = splitPointsBySeg.get(idx);
    if (!mids || mids.length === 0) {
      atomicSegs.push([a, b, conf]);
      return;
    }
    const ordered = [a, ...mids, b].sort(
      (p1, p2) => Math.hypot(p1[0] - a[0], p1[1] - a[1]) - Math.hypot(p2[0] - a[0], p2[1] - a[1]),
    );
    for (let k = 0; k < ordered.length - 1; k++) {
      if (Math.hypot(ordered[k + 1][0] - ordered[k][0], ordered[k + 1][1] - ordered[k][1]) >= 2) {
        atomicSegs.push([ordered[k], ordered[k + 1], conf]);
      }
    }
  });

  // 2. Snap corridor vertices within SNAP_CORRIDOR_PX into corridor_junction nodes.
  const nodes: GraphNode[] = [];
  let juncSeq = 0;

  function findOrCreateJunction(pt: Point2D, conf: number): GraphNode {
    for (const n of nodes) {
      if (
        n.kind === "corridor_junction" &&
        Math.hypot(n.px[0] - pt[0], n.px[1] - pt[1]) <= SNAP_CORRIDOR_PX
      ) {
        return n;
      }
    }
    juncSeq += 1;
    const created: GraphNode = {
      id: `${floorId}_junc_${juncSeq}`,
      floor_id: floorId,
      kind: "corridor_junction",
      room_id: null,
      label: null,
      px: [Math.round(pt[0] * 10) / 10, Math.round(pt[1] * 10) / 10],
      x_m: 0,
      y_m: 0,
      lng: 0,
      lat: 0,
      door_width_m: null,
      accessible_wheelchair: true,
      usable_in_emergency: true,
      connected_floor_node_id: null,
      connected_floor_node_ids: [],
      confidence: conf,
    };
    nodes.push(created);
    return created;
  }

  const edges: GraphEdge[] = [];
  let edgeSeq = 0;
  const edgePairKeys = new Set<string>();

  function addUniqueEdge(uId: string, vId: string): GraphEdge | null {
    if (uId === vId) return null;
    const key = uId < vId ? `${uId}::${vId}` : `${vId}::${uId}`;
    if (edgePairKeys.has(key)) return null;
    edgePairKeys.add(key);
    edgeSeq += 1;
    const edge: GraphEdge = {
      id: `${floorId}_edg_${edgeSeq}`,
      from_node_id: uId,
      to_node_id: vId,
      distance_m: 0,
      bidirectional: true,
      is_vertical: false,
      accessible_wheelchair: true,
      usable_in_emergency: true,
    };
    edges.push(edge);
    return edge;
  }

  for (const [a, b, conf] of atomicSegs) {
    const u = findOrCreateJunction(a, conf);
    const v = findOrCreateJunction(b, conf);
    addUniqueEdge(u.id, v.id);
  }

  // 3. Process openings & facilities, snap room_door onto room wall, and project orthogonally to corridor!
  let facSeq = 0;
  const facilityNodes: GraphNode[] = [];

  for (const op of raw.openings_and_facilities) {
    facSeq += 1;
    let pt = clampToEffectiveCanvas(op.point_px, canvas);
    let resolvedRoomId = op.attached_room_temp_id
      ? tempRoomToId.get(op.attached_room_temp_id) ?? null
      : null;

    if (op.kind === "room_door") {
      // Find target room (explicit or nearest perimeter within DOOR_WALL_SNAP_PX)
      let bestRoom: RoomDraft | null = resolvedRoomId
        ? rooms.find((r) => r.id === resolvedRoomId) ?? null
        : null;
      let bestSnapPt: Point2D | null = null;
      let bestDist = Infinity;

      const candidateRooms = bestRoom ? [bestRoom] : rooms;
      for (const rm of candidateRooms) {
        const ring = [...rm.polygon_px, rm.polygon_px[0]];
        for (let i = 0; i < ring.length - 1; i++) {
          const proj = projectPointToSegment(pt, ring[i], ring[i + 1]);
          if (proj.distM < bestDist) {
            bestDist = proj.distM;
            bestSnapPt = proj.projected;
            if (!bestRoom) bestRoom = rm;
          }
        }
      }

      if (bestRoom && bestSnapPt && bestDist <= DOOR_WALL_SNAP_PX) {
        resolvedRoomId = bestRoom.id;
        pt = [Math.round(bestSnapPt[0] * 10) / 10, Math.round(bestSnapPt[1] * 10) / 10];
      }
    }

    const isStairs = op.kind === "stairs_regular" || op.kind === "stairs_emergency";
    const isElevator = op.kind === "elevator";
    const fNode: GraphNode = {
      id: `${floorId}_${op.kind}_${facSeq}`,
      floor_id: floorId,
      kind: op.kind,
      room_id: op.kind === "room_door" ? resolvedRoomId : null,
      label: op.label?.trim() || null,
      px: pt,
      x_m: 0,
      y_m: 0,
      lng: 0,
      lat: 0,
      door_width_m: op.kind === "room_door" || isElevator ? 1.0 : null,
      accessible_wheelchair: !isStairs,
      usable_in_emergency: !isElevator,
      connected_floor_node_id: null,
      connected_floor_node_ids: [],
      confidence: op.confidence,
    };
    nodes.push(fNode);
    facilityNodes.push(fNode);
  }

  // Orthogonal projection from each facility/door node onto the corridor graph.
  const nodeMap = new Map<string, GraphNode>(nodes.map((n) => [n.id, n]));

  for (const fNode of facilityNodes) {
    // Only project onto corridor edges (between corridor_junctions)
    const corridorEdges = edges.filter((e) => {
      const u = nodeMap.get(e.from_node_id);
      const v = nodeMap.get(e.to_node_id);
      return u?.kind === "corridor_junction" && v?.kind === "corridor_junction";
    });

    let bestEdgeIdx = -1;
    let bestDist = Infinity;
    let bestProjPt: Point2D | null = null;
    let bestU: GraphNode | null = null;
    let bestV: GraphNode | null = null;

    corridorEdges.forEach((ce) => {
      const u = nodeMap.get(ce.from_node_id)!;
      const v = nodeMap.get(ce.to_node_id)!;
      const proj = projectPointToSegment(fNode.px, u.px, v.px);
      if (proj.distM < bestDist) {
        bestDist = proj.distM;
        bestProjPt = proj.projected;
        bestEdgeIdx = edges.indexOf(ce);
        bestU = u;
        bestV = v;
      }
    });

    if (bestDist <= MAX_CORRIDOR_ATTACH_PX && bestProjPt && bestU && bestV && bestEdgeIdx >= 0) {
      const uNode = bestU as GraphNode;
      const vNode = bestV as GraphNode;
      const projPt = bestProjPt as Point2D;

      if (Math.hypot(projPt[0] - uNode.px[0], projPt[1] - uNode.px[1]) <= SNAP_CORRIDOR_PX) {
        addUniqueEdge(fNode.id, uNode.id);
      } else if (Math.hypot(projPt[0] - vNode.px[0], projPt[1] - vNode.px[1]) <= SNAP_CORRIDOR_PX) {
        addUniqueEdge(fNode.id, vNode.px ? vNode.id : uNode.id);
      } else {
        // Split corridor edge at orthogonal projection point
        const oldEdge = edges[bestEdgeIdx];
        const oldKey =
          oldEdge.from_node_id < oldEdge.to_node_id
            ? `${oldEdge.from_node_id}::${oldEdge.to_node_id}`
            : `${oldEdge.to_node_id}::${oldEdge.from_node_id}`;
        edgePairKeys.delete(oldKey);
        edges.splice(bestEdgeIdx, 1);

        juncSeq += 1;
        const splitJunc: GraphNode = {
          id: `${floorId}_junc_${juncSeq}`,
          floor_id: floorId,
          kind: "corridor_junction",
          room_id: null,
          label: null,
          px: [Math.round(projPt[0] * 10) / 10, Math.round(projPt[1] * 10) / 10],
          x_m: 0,
          y_m: 0,
          lng: 0,
          lat: 0,
          door_width_m: null,
          accessible_wheelchair: true,
          usable_in_emergency: true,
          connected_floor_node_id: null,
          connected_floor_node_ids: [],
          confidence: fNode.confidence,
        };
        nodes.push(splitJunc);
        nodeMap.set(splitJunc.id, splitJunc);

        addUniqueEdge(uNode.id, splitJunc.id);
        addUniqueEdge(splitJunc.id, vNode.id);
        addUniqueEdge(fNode.id, splitJunc.id);
      }
    } else {
      // Fallback if only isolated junctions exist without edges
      let nearestJunc: GraphNode | null = null;
      let minJDist = Infinity;
      for (const n of nodes) {
        if (n.kind === "corridor_junction") {
          const d = Math.hypot(n.px[0] - fNode.px[0], n.px[1] - fNode.px[1]);
          if (d < minJDist) {
            minJDist = d;
            nearestJunc = n;
          }
        }
      }
      if (nearestJunc && minJDist <= MAX_CORRIDOR_ATTACH_PX) {
        addUniqueEdge(fNode.id, nearestJunc.id);
      }
    }
  }

  return {
    rooms,
    navigation_graph: { nodes, edges },
  };
}
