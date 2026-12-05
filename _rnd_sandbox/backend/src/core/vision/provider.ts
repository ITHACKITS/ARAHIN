import { z } from "zod";
import { CanvasMeta, NodeKindSchema, Point2DSchema, RoomCategorySchema } from "../spatial/schemas.js";

export const RawVisionRoomSchema = z.object({
  temp_id: z.string().min(1),
  code: z.string().nullable().default(null),
  name: z.string().nullable().default(null),
  category: RoomCategorySchema.default("unknown"),
  polygon_px: z.array(Point2DSchema).min(3),
  confidence: z.number().min(0).max(1).default(0.8),
});
export type RawVisionRoom = z.infer<typeof RawVisionRoomSchema>;

export const RawVisionOpeningSchema = z.object({
  temp_id: z.string().min(1),
  kind: NodeKindSchema,
  attached_room_temp_id: z.string().nullable().default(null),
  label: z.string().nullable().default(null),
  point_px: Point2DSchema,
  width_px: z.number().positive().nullable().default(20),
  confidence: z.number().min(0).max(1).default(0.8),
});
export type RawVisionOpening = z.infer<typeof RawVisionOpeningSchema>;

export const RawVisionCorridorSchema = z.object({
  polyline_px: z.array(Point2DSchema).min(2),
  confidence: z.number().min(0).max(1).default(0.85),
});
export type RawVisionCorridor = z.infer<typeof RawVisionCorridorSchema>;

export const RawVisionExtractionSchema = z.object({
  rooms: z.array(RawVisionRoomSchema).default([]),
  openings_and_facilities: z.array(RawVisionOpeningSchema).default([]),
  corridor_centerlines: z.array(RawVisionCorridorSchema).default([]),
});
export type RawVisionExtraction = z.infer<typeof RawVisionExtractionSchema>;

export interface FloorplanVisionProvider {
  readonly name: string;
  isConfigured(): boolean;
  extractFloorplan(imagePngBuffer: Buffer, canvas: CanvasMeta): Promise<RawVisionExtraction>;
}

export class VisionExtractionError extends Error {
  constructor(
    message: string,
    readonly providerName: string,
    readonly retryable = false,
    readonly statusCode = 502,
  ) {
    super(message);
    this.name = "VisionExtractionError";
  }
}

export class FallbackVisionOrchestrator {
  constructor(private readonly providers: FloorplanVisionProvider[]) {}

  configuredProviders(): string[] {
    return this.providers.filter((p) => p.isConfigured()).map((p) => p.name);
  }

  async extract(
    imagePngBuffer: Buffer,
    canvas: CanvasMeta,
    preferredProvider?: string,
  ): Promise<{ providerUsed: string; extraction: RawVisionExtraction }> {
    const active = this.providers.filter((p) => p.isConfigured());
    if (active.length === 0) {
      throw new VisionExtractionError(
        "No Vision AI provider API key is configured on the backend.",
        "none",
        false,
        503,
      );
    }

    const ordered = preferredProvider
      ? [
          ...active.filter((p) => p.name === preferredProvider),
          ...active.filter((p) => p.name !== preferredProvider),
        ]
      : active;

    const errors: string[] = [];
    for (const provider of ordered) {
      try {
        const extraction = await provider.extractFloorplan(imagePngBuffer, canvas);
        return { providerUsed: provider.name, extraction };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        errors.push(`${provider.name}: ${msg}`);
      }
    }

    throw new VisionExtractionError(
      `All configured Vision AI providers failed. Details: ${errors.join(" | ")}`,
      ordered.map((p) => p.name).join(","),
      false,
      502,
    );
  }
}
