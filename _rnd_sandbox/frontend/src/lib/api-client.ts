export type Point2D = [number, number];

export interface Building {
  id: string;
  slug: string;
  name: string;
  origin_lng: number;
  origin_lat: number;
  north_bearing_deg: number;
  geofence_radius_m: number;
  default_wall_height_m: number;
  default_door_width_m: number;
}

export interface FloorSummary {
  id: string;
  floor_number: number;
  floor_label: string;
  elevation_m: number;
  status: string;
  has_published_snapshot: boolean;
  updated_at: string;
}

export interface Calibration {
  point_a_px: Point2D;
  point_b_px: Point2D;
  real_distance_m: number;
  pixel_distance: number;
  meters_per_pixel: number;
  anchor_px: Point2D;
}

export type RoomCategory =
  | "classroom"
  | "office"
  | "retail"
  | "medical"
  | "restroom"
  | "prayer_room"
  | "lobby"
  | "utility"
  | "unknown";

export interface RoomDraft {
  id: string;
  code: string | null;
  name: string | null;
  category: RoomCategory;
  aliases: string[];
  is_navigable: boolean;
  polygon_px: Point2D[];
  polygon_local_m: Point2D[];
  height_m: number;
  base_height_m: number;
  confidence: number;
  needs_human_review: boolean;
}

export type NodeKind =
  | "room_door"
  | "corridor_junction"
  | "main_entrance"
  | "elevator"
  | "stairs_regular"
  | "stairs_emergency"
  | "emergency_exit";

export interface GraphNode {
  id: string;
  floor_id: string;
  kind: NodeKind;
  room_id: string | null;
  label: string | null;
  px: Point2D;
  x_m: number;
  y_m: number;
  lng: number;
  lat: number;
  door_width_m: number | null;
  accessible_wheelchair: boolean;
  usable_in_emergency: boolean;
  connected_floor_node_id: string | null;
  connected_floor_node_ids: string[];
  confidence: number;
}

export interface GraphEdge {
  id: string;
  from_node_id: string;
  to_node_id: string;
  distance_m: number;
  bidirectional: boolean;
  is_vertical: boolean;
  accessible_wheelchair: boolean;
  usable_in_emergency: boolean;
}

export interface ValidationIssue {
  code: string;
  message: string;
  target_id: string | null;
}

export interface FloorDraft {
  id: string;
  building_id: string;
  floor_number: number;
  floor_label: string;
  elevation_m: number;
  status: "uploaded" | "extracting" | "extraction_failed" | "draft_review" | "published";
  canvas: {
    width_px: number;
    height_px: number;
    letterbox_pad_x_px: number;
    letterbox_pad_y_px: number;
    effective_width_px: number;
    effective_height_px: number;
    image_url: string;
  };
  calibration: Calibration | null;
  rooms: RoomDraft[];
  navigation_graph: {
    nodes: GraphNode[];
    edges: GraphEdge[];
  };
  geojson: {
    type: "FeatureCollection";
    features: Array<{
      type: "Feature";
      id: string;
      properties: Record<string, unknown>;
      geometry: { type: "Polygon"; coordinates: Point2D[][] };
    }>;
  };
  validation: {
    is_publishable: boolean;
    blocking_errors: ValidationIssue[];
    review_warnings: ValidationIssue[];
    unreachable_room_ids: string[];
    isolated_node_ids: string[];
  };
}

export interface DoorSignOcrResult {
  code: string | null;
  name: string | null;
  category: RoomCategory;
  confidence: number;
  raw_text: string | null;
}

export function resolveApiUrl(baseUrl: string, path: string): string {
  const cleanBase = baseUrl.trim().replace(/\/+$/, "");
  if (!cleanBase) return path; // Same-origin rewrite (/api/v1/*)
  return `${cleanBase}${path}`;
}

export async function apiRequest<T>(
  baseUrl: string,
  path: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(resolveApiUrl(baseUrl, path), init);
  const text = await res.text();
  let json: unknown = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { message: text };
  }
  if (!res.ok) {
    const errObj = json as { message?: string; error?: string };
    throw new Error(
      `HTTP ${res.status}: ${errObj.message ?? errObj.error ?? res.statusText}`,
    );
  }
  return json as T;
}
