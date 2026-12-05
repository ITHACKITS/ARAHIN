import { z } from "zod";

export const Point2DSchema = z.tuple([z.number().finite(), z.number().finite()]);
export type Point2D = z.infer<typeof Point2DSchema>;

export const BuildingSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  name: z.string().min(1).max(160),
  origin_lng: z.number().min(-180).max(180).default(107.6107),
  origin_lat: z.number().min(-85).max(85).default(-6.8915),
  north_bearing_deg: z.number().min(0).max(360).default(0),
  geofence_radius_m: z.number().min(10).max(2000).default(75),
  default_wall_height_m: z.number().min(1.5).max(12).default(2.8),
  default_door_width_m: z.number().min(0.6).max(4).default(1.0),
});
export type Building = z.infer<typeof BuildingSchema>;

export const CreateBuildingInputSchema = BuildingSchema.omit({ id: true }).extend({
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/).optional(),
});
export type CreateBuildingInput = z.infer<typeof CreateBuildingInputSchema>;

export const FloorStatusSchema = z.enum([
  "uploaded",
  "extracting",
  "extraction_failed",
  "draft_review",
  "published",
]);
export type FloorStatus = z.infer<typeof FloorStatusSchema>;

export const CanvasMetaSchema = z.object({
  width_px: z.number().int().positive().default(1000),
  height_px: z.number().int().positive().default(1000),
  letterbox_pad_x_px: z.number().int().min(0),
  letterbox_pad_y_px: z.number().int().min(0),
  effective_width_px: z.number().int().positive(),
  effective_height_px: z.number().int().positive(),
  image_url: z.string().min(1),
});
export type CanvasMeta = z.infer<typeof CanvasMetaSchema>;

export const CalibrationInputSchema = z.object({
  point_a_px: Point2DSchema,
  point_b_px: Point2DSchema,
  real_distance_m: z.number().min(0.5).max(500),
  anchor_px: Point2DSchema.optional(),
});
export type CalibrationInput = z.infer<typeof CalibrationInputSchema>;

export const CalibrationSchema = z.object({
  point_a_px: Point2DSchema,
  point_b_px: Point2DSchema,
  real_distance_m: z.number().min(0.5).max(500),
  pixel_distance: z.number().min(20),
  meters_per_pixel: z.number().min(0.001).max(1.0),
  anchor_px: Point2DSchema.default([500, 500]),
});
export type Calibration = z.infer<typeof CalibrationSchema>;

export const RoomCategorySchema = z.enum([
  "classroom",
  "office",
  "retail",
  "medical",
  "restroom",
  "prayer_room",
  "lobby",
  "utility",
  "unknown",
]);
export type RoomCategory = z.infer<typeof RoomCategorySchema>;

export const RoomDraftSchema = z.object({
  id: z.string().min(1),
  code: z.string().max(40).nullable().default(null),
  name: z.string().max(160).nullable().default(null),
  category: RoomCategorySchema.default("unknown"),
  aliases: z.array(z.string().max(80)).default([]),
  is_navigable: z.boolean().default(true),
  polygon_px: z.array(Point2DSchema).min(3),
  polygon_local_m: z.array(Point2DSchema).default([]),
  height_m: z.number().min(0.5).max(20).default(2.8),
  base_height_m: z.number().min(0).max(20).default(0),
  confidence: z.number().min(0).max(1).default(1),
  needs_human_review: z.boolean().default(false),
});
export type RoomDraft = z.infer<typeof RoomDraftSchema>;

export const NodeKindSchema = z.enum([
  "room_door",
  "corridor_junction",
  "main_entrance",
  "elevator",
  "stairs_regular",
  "stairs_emergency",
  "emergency_exit",
]);
export type NodeKind = z.infer<typeof NodeKindSchema>;

export const GraphNodeSchema = z.object({
  id: z.string().min(1),
  floor_id: z.string().min(1),
  kind: NodeKindSchema,
  room_id: z.string().nullable().default(null),
  label: z.string().max(120).nullable().default(null),
  px: Point2DSchema,
  x_m: z.number().default(0),
  y_m: z.number().default(0),
  lng: z.number().default(0),
  lat: z.number().default(0),
  door_width_m: z.number().min(0.5).max(5).nullable().default(null),
  accessible_wheelchair: z.boolean().default(true),
  usable_in_emergency: z.boolean().default(true),
  connected_floor_node_id: z.string().nullable().default(null),
  connected_floor_node_ids: z.array(z.string()).default([]),
  confidence: z.number().min(0).max(1).default(1),
});
export type GraphNode = z.infer<typeof GraphNodeSchema>;

export const GraphEdgeSchema = z.object({
  id: z.string().min(1),
  from_node_id: z.string().min(1),
  to_node_id: z.string().min(1),
  distance_m: z.number().nonnegative().default(0),
  bidirectional: z.boolean().default(true),
  is_vertical: z.boolean().default(false),
  accessible_wheelchair: z.boolean().default(true),
  usable_in_emergency: z.boolean().default(true),
});
export type GraphEdge = z.infer<typeof GraphEdgeSchema>;

export const NavigationGraphSchema = z.object({
  nodes: z.array(GraphNodeSchema).default([]),
  edges: z.array(GraphEdgeSchema).default([]),
});
export type NavigationGraph = z.infer<typeof NavigationGraphSchema>;

export const ValidationIssueSchema = z.object({
  code: z.string(),
  message: z.string(),
  target_id: z.string().nullable().default(null),
});
export type ValidationIssue = z.infer<typeof ValidationIssueSchema>;

export const ValidationReportSchema = z.object({
  is_publishable: z.boolean(),
  blocking_errors: z.array(ValidationIssueSchema),
  review_warnings: z.array(ValidationIssueSchema),
  unreachable_room_ids: z.array(z.string()),
  isolated_node_ids: z.array(z.string()),
});
export type ValidationReport = z.infer<typeof ValidationReportSchema>;

export const GeoJsonPolygonFeatureSchema = z.object({
  type: z.literal("Feature"),
  id: z.string(),
  properties: z.record(z.unknown()),
  geometry: z.object({
    type: z.literal("Polygon"),
    coordinates: z.array(z.array(Point2DSchema)),
  }),
});
export type GeoJsonPolygonFeature = z.infer<typeof GeoJsonPolygonFeatureSchema>;

export const GeoJsonFeatureCollectionSchema = z.object({
  type: z.literal("FeatureCollection"),
  features: z.array(GeoJsonPolygonFeatureSchema),
});
export type GeoJsonFeatureCollection = z.infer<typeof GeoJsonFeatureCollectionSchema>;

export const FloorDraftSchema = z.object({
  id: z.string().min(1),
  building_id: z.string().min(1),
  floor_number: z.number().int().min(-10).max(200),
  floor_label: z.string().min(1).max(80),
  elevation_m: z.number().default(0),
  status: FloorStatusSchema,
  canvas: CanvasMetaSchema,
  calibration: CalibrationSchema.nullable().default(null),
  rooms: z.array(RoomDraftSchema).default([]),
  navigation_graph: NavigationGraphSchema.default({ nodes: [], edges: [] }),
  geojson: GeoJsonFeatureCollectionSchema.default({ type: "FeatureCollection", features: [] }),
  validation: ValidationReportSchema.default({
    is_publishable: false,
    blocking_errors: [],
    review_warnings: [],
    unreachable_room_ids: [],
    isolated_node_ids: [],
  }),
});
export type FloorDraft = z.infer<typeof FloorDraftSchema>;

export const UpdateFloorDraftInputSchema = z.object({
  floor_label: z.string().min(1).max(80).optional(),
  elevation_m: z.number().optional(),
  rooms: z.array(RoomDraftSchema),
  navigation_graph: NavigationGraphSchema,
});
export type UpdateFloorDraftInput = z.infer<typeof UpdateFloorDraftInputSchema>;

export const SharedDoorAnchorSchema = z.object({
  existing_door_node_id: z.string().min(1),
  local_door_point_m: Point2DSchema,
  local_outward_heading_deg: z.number().min(0).max(360).default(0),
});
export type SharedDoorAnchor = z.infer<typeof SharedDoorAnchorSchema>;

export const CameraRoomInputSchema = z.object({
  temp_id: z.string().min(1),
  code: z.string().max(40).nullable().default(null),
  name: z.string().max(160).nullable().default(null),
  category: RoomCategorySchema.default("unknown"),
  polygon_local_m: z.array(Point2DSchema).min(3),
  height_m: z.number().min(1.5).max(12).default(2.8),
  orthogonal_snap: z.boolean().default(true),
  anchor_shared_door: SharedDoorAnchorSchema.nullable().default(null),
  confidence: z.number().min(0).max(1).default(0.9),
});
export type CameraRoomInput = z.infer<typeof CameraRoomInputSchema>;

export const CameraOpeningInputSchema = z.object({
  temp_id: z.string().min(1),
  kind: NodeKindSchema,
  attached_room_temp_id: z.string().nullable().default(null),
  label: z.string().max(120).nullable().default(null),
  point_local_m: Point2DSchema,
  door_width_m: z.number().min(0.5).max(4).nullable().default(1.0),
  heading_deg: z.number().min(0).max(360).nullable().default(null),
  confidence: z.number().min(0).max(1).default(0.9),
});
export type CameraOpeningInput = z.infer<typeof CameraOpeningInputSchema>;

export const CameraScanInputSchema = z.object({
  mode: z.enum(["replace", "append_via_door"]).default("replace"),
  floor_number: z.number().int().min(-10).max(200).optional(),
  floor_label: z.string().min(1).max(80).optional(),
  compass_north_deg: z.number().min(0).max(360).default(0),
  capture_source: z.enum(["webxr_hit_test", "orientation_raycast", "camera_360_ai", "lab_gpu"]).default("orientation_raycast"),
  rooms: z.array(CameraRoomInputSchema).min(1),
  openings_and_facilities: z.array(CameraOpeningInputSchema).default([]),
  corridor_centerlines_m: z.array(z.array(Point2DSchema).min(2)).default([]),
});
export type CameraScanInput = z.infer<typeof CameraScanInputSchema>;

export const CameraFrameMetaSchema = z.object({
  index: z.number().int().min(0).max(15),
  yaw_deg: z.number().min(0).max(360),
  pitch_deg: z.number().min(-90).max(90).default(0),
  camera_height_m: z.number().min(0.4).max(3.0).default(1.4),
  timestamp_ms: z.number().optional(),
});
export type CameraFrameMeta = z.infer<typeof CameraFrameMetaSchema>;

export const DoorSignOcrResultSchema = z.object({
  code: z.string().max(40).nullable().default(null),
  name: z.string().max(160).nullable().default(null),
  category: RoomCategorySchema.default("unknown"),
  confidence: z.number().min(0).max(1).default(0),
  raw_text: z.string().max(300).nullable().default(null),
});
export type DoorSignOcrResult = z.infer<typeof DoorSignOcrResultSchema>;
