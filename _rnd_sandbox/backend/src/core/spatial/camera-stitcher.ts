import sharp from "sharp";
import { closeAndOrientCcwRing, computeCalibration, localMetersToPixel } from "./projection.js";
import {
  Building,
  Calibration,
  CameraScanInput,
  FloorDraft,
  FloorDraftSchema,
  GraphEdge,
  GraphNode,
  Point2D,
  RoomDraft,
  RoomDraftSchema,
} from "./schemas.js";
import { recomputeAndValidateFloor } from "./topology-validator.js";
import { projectPointToSegment } from "./wall-extrusion.js";

const DEG_TO_RAD = Math.PI / 180;

/**
 * Orthogonal snap aligns consecutive room wall edges that are within toleranceDeg
 * of 90-degree multiples to produce crisp floorplan polygons from handheld taps.
 */
export function applyOrthogonalSnap(pointsM: Point2D[], toleranceDeg = 12): Point2D[] {
  const closed = closeAndOrientCcwRing(pointsM);
  if (closed.length < 4) return closed;
  const open = closed.slice(0, -1);
  if (open.length < 3) return closed;

  // Base reference angle from the first edge.
  const baseAngle = Math.atan2(open[1][1] - open[0][1], open[1][0] - open[0][0]);
  const snapped: Point2D[] = [[open[0][0], open[0][1]]];
  const tolRad = toleranceDeg * DEG_TO_RAD;

  for (let i = 1; i < open.length; i++) {
    const prevRaw = open[i - 1];
    const currRaw = open[i];
    const len = Math.hypot(currRaw[0] - prevRaw[0], currRaw[1] - prevRaw[1]);
    if (len < 0.05) continue;

    const rawAng = Math.atan2(currRaw[1] - prevRaw[1], currRaw[0] - prevRaw[0]);
    const rel = rawAng - baseAngle;
    const nearestQuad = Math.round(rel / (Math.PI / 2)) * (Math.PI / 2);
    const diff = Math.abs(Math.atan2(Math.sin(rel - nearestQuad), Math.cos(rel - nearestQuad)));
    const finalAng = diff <= tolRad ? baseAngle + nearestQuad : rawAng;

    const prevSnapped = snapped[snapped.length - 1];
    snapped.push([
      Number((prevSnapped[0] + Math.cos(finalAng) * len).toFixed(3)),
      Number((prevSnapped[1] + Math.sin(finalAng) * len).toFixed(3)),
    ]);
  }

  return closeAndOrientCcwRing(snapped);
}

function rigidTransform2D(
  pt: Point2D,
  localOrigin: Point2D,
  targetOrigin: Point2D,
  deltaRad: number,
): Point2D {
  const dx = pt[0] - localOrigin[0];
  const dy = pt[1] - localOrigin[1];
  const cosD = Math.cos(deltaRad);
  const sinD = Math.sin(deltaRad);
  return [
    Number((targetOrigin[0] + dx * cosD - dy * sinD).toFixed(4)),
    Number((targetOrigin[1] + dx * sinD + dy * cosD).toFixed(4)),
  ];
}

function estimateDoorOutwardHeadingRad(doorPt: Point2D, roomPolyM: Point2D[]): number {
  if (roomPolyM.length < 4) return 0;
  let cx = 0;
  let cy = 0;
  const n = roomPolyM.length - 1;
  for (let i = 0; i < n; i++) {
    cx += roomPolyM[i][0];
    cy += roomPolyM[i][1];
  }
  cx /= n;
  cy /= n;
  return Math.atan2(doorPt[1] - cy, doorPt[0] - cx);
}

function synthesizeCanvasAndCalibration(
  allPointsM: Point2D[],
): { calibration: Calibration; shiftedMetersOffset: Point2D } {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const [x, y] of allPointsM) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  if (!Number.isFinite(minX)) {
    minX = -5;
    maxX = 5;
    minY = -5;
    maxY = 5;
  }

  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  const spanX = Math.max(4, maxX - minX);
  const spanY = Math.max(4, maxY - minY);
  const maxSpan = Math.max(spanX, spanY);
  // Fit span inside 760px of the 1000x1000 canvas (12% margin per side).
  const metersPerPixel = Math.max(0.005, Math.min(0.8, maxSpan / 760));
  const realDistanceM = Number((metersPerPixel * 760).toFixed(3));

  const calibration = computeCalibration({
    point_a_px: [120, 500],
    point_b_px: [880, 500],
    real_distance_m: realDistanceM,
    anchor_px: [500, 500],
  });

  return { calibration, shiftedMetersOffset: [centerX, centerY] };
}

export async function renderSyntheticFloorplanPng(
  rooms: RoomDraft[],
  nodes: GraphNode[],
  edges: GraphEdge[],
  calibration: Calibration,
): Promise<Buffer> {
  const roomSvg = rooms
    .map((r) => {
      const pts = r.polygon_px.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
      let cx = 0;
      let cy = 0;
      for (const p of r.polygon_px) {
        cx += p[0];
        cy += p[1];
      }
      cx /= Math.max(1, r.polygon_px.length);
      cy /= Math.max(1, r.polygon_px.length);
      const label = (r.name ?? r.code ?? r.id).replace(/[<>&"]/g, "");
      return `<polygon points="${pts}" fill="#f1f5f9" stroke="#0f172a" stroke-width="5" />
      <text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="bold" fill="#0f172a">${label}</text>`;
    })
    .join("\n");

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const edgeSvg = edges
    .map((e) => {
      const u = nodeMap.get(e.from_node_id);
      const v = nodeMap.get(e.to_node_id);
      if (!u || !v) return "";
      return `<line x1="${u.px[0]}" y1="${u.px[1]}" x2="${v.px[0]}" y2="${v.px[1]}" stroke="#cbd5e1" stroke-width="4" stroke-dasharray="8 6" />`;
    })
    .join("\n");

  const scaleBarMeters = Math.max(1, Math.round(calibration.meters_per_pixel * 200));
  const scaleBarPx = Math.round(scaleBarMeters / calibration.meters_per_pixel);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">
    <rect width="1000" height="1000" fill="#ffffff" />
    ${edgeSvg}
    ${roomSvg}
    <g transform="translate(40, 945)">
      <line x1="0" y1="12" x2="${scaleBarPx}" y2="12" stroke="#0369a1" stroke-width="4" />
      <line x1="0" y1="4" x2="0" y2="20" stroke="#0369a1" stroke-width="3" />
      <line x1="${scaleBarPx}" y1="4" x2="${scaleBarPx}" y2="20" stroke="#0369a1" stroke-width="3" />
      <text x="0" y="0" font-family="sans-serif" font-size="15" font-weight="bold" fill="#0369a1">Skala Pindai Kamera: ${scaleBarMeters} m</text>
    </g>
  </svg>`;

  return sharp(Buffer.from(svg)).png({ compressionLevel: 8 }).toBuffer();
}

export interface StitchedFloorResult {
  floor: FloorDraft;
  backgroundPng: Buffer;
}

export async function stitchCameraScanToFloor(
  building: Building,
  floorId: string,
  floorNumber: number,
  floorLabel: string,
  existingFloor: FloorDraft | null,
  input: CameraScanInput,
  buildingNodesLookup?: Map<string, string>,
): Promise<StitchedFloorResult> {
  const isAppend = input.mode === "append_via_door" && existingFloor !== null;

  // Keep existing geometry in local floor meters when appending.
  const mergedRoomsM: Array<{
    id: string;
    code: string | null;
    name: string | null;
    category: RoomDraft["category"];
    aliases: string[];
    is_navigable: boolean;
    polygon_m: Point2D[];
    height_m: number;
    base_height_m: number;
    confidence: number;
    needs_human_review: boolean;
  }> = isAppend
    ? existingFloor.rooms.map((r) => ({
        id: r.id,
        code: r.code,
        name: r.name,
        category: r.category,
        aliases: r.aliases,
        is_navigable: r.is_navigable,
        polygon_m: r.polygon_local_m.length >= 4 ? r.polygon_local_m : [],
        height_m: r.height_m,
        base_height_m: r.base_height_m,
        confidence: r.confidence,
        needs_human_review: r.needs_human_review,
      }))
    : [];

  const mergedNodesM: Array<{
    id: string;
    kind: GraphNode["kind"];
    room_id: string | null;
    label: string | null;
    pt_m: Point2D;
    door_width_m: number | null;
    accessible_wheelchair: boolean;
    usable_in_emergency: boolean;
    connected_floor_node_id: string | null;
    connected_floor_node_ids: string[];
    confidence: number;
  }> = isAppend
    ? existingFloor.navigation_graph.nodes.map((n) => ({
        id: n.id,
        kind: n.kind,
        room_id: n.room_id,
        label: n.label,
        pt_m: [n.x_m, n.y_m],
        door_width_m: n.door_width_m,
        accessible_wheelchair: n.accessible_wheelchair,
        usable_in_emergency: n.usable_in_emergency,
        connected_floor_node_id: n.connected_floor_node_id,
        connected_floor_node_ids: n.connected_floor_node_ids,
        confidence: n.confidence,
      }))
    : [];

  const mergedEdges: GraphEdge[] = isAppend ? [...existingFloor.navigation_graph.edges] : [];

  const tempRoomToId = new Map<string, string>();
  const roomTransforms = new Map<
    string,
    { localOrigin: Point2D; targetOrigin: Point2D; deltaRad: number; sharedDoorNodeId: string | null }
  >();

  let roomCounter = mergedRoomsM.length;
  for (const rawRoom of input.rooms) {
    roomCounter += 1;
    const roomId = `rm_cam_${roomCounter}`;
    tempRoomToId.set(rawRoom.temp_id, roomId);

    const basePoly = rawRoom.orthogonal_snap
      ? applyOrthogonalSnap(rawRoom.polygon_local_m)
      : closeAndOrientCcwRing(rawRoom.polygon_local_m);

    let transform = {
      localOrigin: [0, 0] as Point2D,
      targetOrigin: [0, 0] as Point2D,
      deltaRad: 0,
      sharedDoorNodeId: null as string | null,
    };

    if (isAppend && rawRoom.anchor_shared_door) {
      const anchor = rawRoom.anchor_shared_door;
      const existingDoor = mergedNodesM.find((n) => n.id === anchor.existing_door_node_id);
      if (existingDoor) {
        const existingRoom = existingDoor.room_id
          ? mergedRoomsM.find((r) => r.id === existingDoor.room_id)
          : null;
        const existingOutwardRad = existingRoom
          ? estimateDoorOutwardHeadingRad(existingDoor.pt_m, existingRoom.polygon_m)
          : 0;
        const localHeadingRad = anchor.local_outward_heading_deg * DEG_TO_RAD;
        // Align new room's entrance opposite to existing room's outward door direction.
        const deltaRad = existingOutwardRad + Math.PI - localHeadingRad;
        transform = {
          localOrigin: anchor.local_door_point_m,
          targetOrigin: existingDoor.pt_m,
          deltaRad,
          sharedDoorNodeId: existingDoor.id,
        };
      }
    }

    roomTransforms.set(rawRoom.temp_id, transform);
    const placedPolyM = closeAndOrientCcwRing(
      basePoly.map((p) =>
        rigidTransform2D(p, transform.localOrigin, transform.targetOrigin, transform.deltaRad),
      ),
    );

    mergedRoomsM.push({
      id: roomId,
      code: rawRoom.code,
      name: rawRoom.name,
      category: rawRoom.category,
      aliases: [],
      is_navigable: rawRoom.category !== "utility",
      polygon_m: placedPolyM,
      height_m: rawRoom.height_m || building.default_wall_height_m,
      base_height_m: 0,
      confidence: rawRoom.confidence,
      needs_human_review:
        input.capture_source === "camera_360_ai" || rawRoom.confidence < 0.75 || !rawRoom.name,
    });
  }

  const defaultTransform =
    roomTransforms.values().next().value ?? {
      localOrigin: [0, 0] as Point2D,
      targetOrigin: [0, 0] as Point2D,
      deltaRad: 0,
      sharedDoorNodeId: null as string | null,
    };

  let nodeSeq = mergedNodesM.length;
  const newlyAddedDoorIds: string[] = [];

  for (const op of input.openings_and_facilities) {
    const tr =
      (op.attached_room_temp_id ? roomTransforms.get(op.attached_room_temp_id) : undefined) ??
      defaultTransform;
    let worldPt = rigidTransform2D(op.point_local_m, tr.localOrigin, tr.targetOrigin, tr.deltaRad);
    const resolvedRoomId = op.attached_room_temp_id
      ? tempRoomToId.get(op.attached_room_temp_id) ?? null
      : null;

    // Snap room_door tightly onto attached room's nearest wall edge.
    if (op.kind === "room_door" && resolvedRoomId) {
      const rm = mergedRoomsM.find((r) => r.id === resolvedRoomId);
      if (rm && rm.polygon_m.length >= 4) {
        let bestDist = Infinity;
        let bestProj: Point2D | null = null;
        for (let i = 0; i < rm.polygon_m.length - 1; i++) {
          const p = projectPointToSegment(worldPt, rm.polygon_m[i], rm.polygon_m[i + 1]);
          if (p.distM < bestDist) {
            bestDist = p.distM;
            bestProj = p.projected;
          }
        }
        if (bestProj && bestDist <= 1.2) {
          worldPt = [Number(bestProj[0].toFixed(4)), Number(bestProj[1].toFixed(4))];
        }
      }
    }

    nodeSeq += 1;
    const isStairs = op.kind === "stairs_regular" || op.kind === "stairs_emergency";
    const isElevator = op.kind === "elevator";
    const nodeId = `${floorId}_cam_${op.kind}_${nodeSeq}`;
    mergedNodesM.push({
      id: nodeId,
      kind: op.kind,
      room_id: op.kind === "room_door" ? resolvedRoomId : null,
      label: op.label,
      pt_m: worldPt,
      door_width_m: op.door_width_m,
      accessible_wheelchair: !isStairs,
      usable_in_emergency: !isElevator,
      connected_floor_node_id: null,
      connected_floor_node_ids: [],
      confidence: op.confidence,
    });
    newlyAddedDoorIds.push(nodeId);

    // If this room anchored onto an existing shared door, connect directly!
    if (tr.sharedDoorNodeId && Math.hypot(worldPt[0] - tr.targetOrigin[0], worldPt[1] - tr.targetOrigin[1]) <= 1.0) {
      mergedEdges.push({
        id: `${floorId}_edg_stitch_${mergedEdges.length + 1}`,
        from_node_id: tr.sharedDoorNodeId,
        to_node_id: nodeId,
        distance_m: 0,
        bidirectional: true,
        is_vertical: false,
        accessible_wheelchair: true,
        usable_in_emergency: true,
      });
    }
  }

  // Ensure every newly added navigable room has at least one room_door (auto-place at wall midpoint if omitted).
  for (const rawRoom of input.rooms) {
    const rid = tempRoomToId.get(rawRoom.temp_id)!;
    const rm = mergedRoomsM.find((r) => r.id === rid)!;
    const hasDoor = mergedNodesM.some((n) => n.kind === "room_door" && n.room_id === rid);
    if (!hasDoor && rm.is_navigable && rm.polygon_m.length >= 4) {
      const tr = roomTransforms.get(rawRoom.temp_id);
      const midPt: Point2D = tr?.sharedDoorNodeId
        ? [tr.targetOrigin[0], tr.targetOrigin[1]]
        : [
            Number(((rm.polygon_m[0][0] + rm.polygon_m[1][0]) / 2).toFixed(4)),
            Number(((rm.polygon_m[0][1] + rm.polygon_m[1][1]) / 2).toFixed(4)),
          ];
      nodeSeq += 1;
      const autoDoorId = `${floorId}_cam_door_${nodeSeq}`;
      mergedNodesM.push({
        id: autoDoorId,
        kind: "room_door",
        room_id: rid,
        label: `Pintu ${rm.name ?? rm.code ?? rid}`,
        pt_m: midPt,
        door_width_m: building.default_door_width_m,
        accessible_wheelchair: true,
        usable_in_emergency: true,
        connected_floor_node_id: null,
        connected_floor_node_ids: [],
        confidence: 0.72,
      });
      newlyAddedDoorIds.push(autoDoorId);
      if (tr?.sharedDoorNodeId) {
        mergedEdges.push({
          id: `${floorId}_edg_stitch_${mergedEdges.length + 1}`,
          from_node_id: tr.sharedDoorNodeId,
          to_node_id: autoDoorId,
          distance_m: 0,
          bidirectional: true,
          is_vertical: false,
          accessible_wheelchair: true,
          usable_in_emergency: true,
        });
      }
    }
  }

  // Ensure floor has an entry root so BFS validator can trace routes immediately.
  const hasEntryRoot = mergedNodesM.some(
    (n) =>
      n.kind === "main_entrance" ||
      n.kind === "elevator" ||
      n.kind === "stairs_regular" ||
      n.kind === "stairs_emergency",
  );
  if (!hasEntryRoot && mergedNodesM.length > 0) {
    const firstDoor = mergedNodesM[0];
    nodeSeq += 1;
    const entryId = `${floorId}_cam_entry_${nodeSeq}`;
    mergedNodesM.push({
      id: entryId,
      kind: "main_entrance",
      room_id: null,
      label: "Titik Masuk Pindai",
      pt_m: [Number((firstDoor.pt_m[0] - 0.8).toFixed(4)), Number((firstDoor.pt_m[1] - 0.8).toFixed(4))],
      door_width_m: 1.2,
      accessible_wheelchair: true,
      usable_in_emergency: true,
      connected_floor_node_id: null,
      connected_floor_node_ids: [],
      confidence: 0.8,
    });
    newlyAddedDoorIds.push(entryId);
  }

  // Build corridor network from explicit centerlines or nearest-neighbor spanning corridor.
  const edgeKeys = new Set(
    mergedEdges.map((e) =>
      e.from_node_id < e.to_node_id
        ? `${e.from_node_id}::${e.to_node_id}`
        : `${e.to_node_id}::${e.from_node_id}`,
    ),
  );
  const addEdge = (uId: string, vId: string) => {
    if (uId === vId) return;
    const k = uId < vId ? `${uId}::${vId}` : `${vId}::${uId}`;
    if (edgeKeys.has(k)) return;
    edgeKeys.add(k);
    mergedEdges.push({
      id: `${floorId}_cam_edg_${mergedEdges.length + 1}`,
      from_node_id: uId,
      to_node_id: vId,
      distance_m: 0,
      bidirectional: true,
      is_vertical: false,
      accessible_wheelchair: true,
      usable_in_emergency: true,
    });
  };

  if (input.corridor_centerlines_m.length > 0) {
    for (const poly of input.corridor_centerlines_m) {
      let prevId: string | null = null;
      for (const pt of poly) {
        const wPt = rigidTransform2D(
          pt,
          defaultTransform.localOrigin,
          defaultTransform.targetOrigin,
          defaultTransform.deltaRad,
        );
        nodeSeq += 1;
        const jId = `${floorId}_cam_junc_${nodeSeq}`;
        mergedNodesM.push({
          id: jId,
          kind: "corridor_junction",
          room_id: null,
          label: null,
          pt_m: wPt,
          door_width_m: null,
          accessible_wheelchair: true,
          usable_in_emergency: true,
          connected_floor_node_id: null,
          connected_floor_node_ids: [],
          confidence: 0.85,
        });
        if (prevId) addEdge(prevId, jId);
        prevId = jId;
      }
    }
  }

  // Connect any disconnected components via Prim's MST over nearest doors/junctions so first draft is A*-ready.
  if (mergedNodesM.length > 1) {
    const visited = new Set<string>([mergedNodesM[0].id]);
    const adj = new Map<string, Set<string>>();
    for (const n of mergedNodesM) adj.set(n.id, new Set());
    for (const e of mergedEdges) {
      adj.get(e.from_node_id)?.add(e.to_node_id);
      adj.get(e.to_node_id)?.add(e.from_node_id);
    }
    const flood = (startId: string) => {
      const q = [startId];
      visited.add(startId);
      while (q.length > 0) {
        const c = q.shift()!;
        for (const nx of adj.get(c) ?? []) {
          if (!visited.has(nx)) {
            visited.add(nx);
            q.push(nx);
          }
        }
      }
    };
    flood(mergedNodesM[0].id);

    while (visited.size < mergedNodesM.length) {
      let bestU: string | null = null;
      let bestV: string | null = null;
      let bestD = Infinity;
      for (const u of mergedNodesM) {
        if (!visited.has(u.id)) continue;
        for (const v of mergedNodesM) {
          if (visited.has(v.id)) continue;
          const d = Math.hypot(v.pt_m[0] - u.pt_m[0], v.pt_m[1] - u.pt_m[1]);
          if (d < bestD) {
            bestD = d;
            bestU = u.id;
            bestV = v.id;
          }
        }
      }
      if (!bestU || !bestV) break;
      addEdge(bestU, bestV);
      adj.get(bestU)?.add(bestV);
      adj.get(bestV)?.add(bestU);
      flood(bestV);
    }
  }

  // Recenter all local meter coordinates cleanly into a 1000x1000 canvas + auto-calibration!
  const allPtsM: Point2D[] = [
    ...mergedRoomsM.flatMap((r) => r.polygon_m),
    ...mergedNodesM.map((n) => n.pt_m),
  ];
  const { calibration, shiftedMetersOffset } = synthesizeCanvasAndCalibration(allPtsM);
  const shift = (pt: Point2D): Point2D => [
    Number((pt[0] - shiftedMetersOffset[0]).toFixed(4)),
    Number((pt[1] - shiftedMetersOffset[1]).toFixed(4)),
  ];

  const finalRooms: RoomDraft[] = mergedRoomsM.map((r) => {
    const centeredM = r.polygon_m.map(shift);
    const polyPx = centeredM
      .slice(0, -1)
      .map((m) => localMetersToPixel(m, calibration).map((v) => Number(v.toFixed(1))) as Point2D);
    return RoomDraftSchema.parse({
      id: r.id,
      code: r.code,
      name: r.name,
      category: r.category,
      aliases: r.aliases,
      is_navigable: r.is_navigable,
      polygon_px: polyPx.length >= 3 ? polyPx : [[400, 400], [600, 400], [600, 600]],
      polygon_local_m: centeredM,
      height_m: r.height_m,
      base_height_m: r.base_height_m,
      confidence: r.confidence,
      needs_human_review: r.needs_human_review,
    });
  });

  const finalNodes: GraphNode[] = mergedNodesM.map((n) => {
    const centeredM = shift(n.pt_m);
    const px = localMetersToPixel(centeredM, calibration).map((v) => Number(v.toFixed(1))) as Point2D;
    return {
      id: n.id,
      floor_id: floorId,
      kind: n.kind,
      room_id: n.room_id,
      label: n.label,
      px,
      x_m: centeredM[0],
      y_m: centeredM[1],
      lng: 0,
      lat: 0,
      door_width_m: n.door_width_m,
      accessible_wheelchair: n.accessible_wheelchair,
      usable_in_emergency: n.usable_in_emergency,
      connected_floor_node_id: n.connected_floor_node_id,
      connected_floor_node_ids: n.connected_floor_node_ids,
      confidence: n.confidence,
    };
  });

  const draft = FloorDraftSchema.parse({
    id: floorId,
    building_id: building.id,
    floor_number: floorNumber,
    floor_label: floorLabel,
    elevation_m: existingFloor?.elevation_m ?? Math.max(0, (floorNumber - 1) * 3.5),
    status: "draft_review",
    canvas: {
      width_px: 1000,
      height_px: 1000,
      letterbox_pad_x_px: 0,
      letterbox_pad_y_px: 0,
      effective_width_px: 1000,
      effective_height_px: 1000,
      image_url: `/api/v1/buildings/${building.id}/floors/${floorId}/image`,
    },
    calibration,
    rooms: finalRooms,
    navigation_graph: { nodes: finalNodes, edges: mergedEdges },
  });

  const validated = recomputeAndValidateFloor(building, draft, buildingNodesLookup);
  if (input.capture_source === "camera_360_ai") {
    validated.validation.review_warnings.push({
      code: "CAMERA_360_SCALE_REVIEW",
      message:
        "Dimensi dari sapuan foto 360 derajat merupakan estimasi visual berbasis standar pintu 0.9 m; harap periksa satu ukuran panjang dinding pada Editor Denah.",
      target_id: null,
    });
  }

  const backgroundPng = await renderSyntheticFloorplanPng(
    validated.rooms,
    validated.navigation_graph.nodes,
    validated.navigation_graph.edges,
    calibration,
  );

  return { floor: validated, backgroundPng };
}
