import { GoogleGenAI, Schema, Type } from "@google/genai";
import sharp from "sharp";
import { CameraFrameMeta, CameraScanInput, CameraScanInputSchema } from "../spatial/schemas.js";
import { buildGeminiModelChain } from "./gemini-adapter.js";
import { VisionExtractionError } from "./provider.js";

export interface ReconstructFrame {
  buffer: Buffer;
  meta: CameraFrameMeta;
}

export interface MultiFrameReconstructorProvider {
  readonly name: string;
  isConfigured(): boolean;
  reconstructFromFrames(frames: ReconstructFrame[]): Promise<CameraScanInput>;
}

const MULTI_FRAME_LAYOUT_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: ["rooms", "openings_and_facilities"],
  properties: {
    rooms: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["temp_id", "category", "polygon_local_m", "confidence"],
        properties: {
          temp_id: { type: Type.STRING },
          code: { type: Type.STRING, nullable: true },
          name: { type: Type.STRING, nullable: true },
          category: {
            type: Type.STRING,
            enum: [
              "classroom",
              "office",
              "retail",
              "medical",
              "restroom",
              "prayer_room",
              "lobby",
              "utility",
              "unknown",
            ],
          },
          polygon_local_m: {
            type: Type.ARRAY,
            items: {
              type: Type.ARRAY,
              items: { type: Type.NUMBER },
            },
          },
          height_m: { type: Type.NUMBER },
          confidence: { type: Type.NUMBER },
        },
      },
    },
    openings_and_facilities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["temp_id", "kind", "point_local_m", "confidence"],
        properties: {
          temp_id: { type: Type.STRING },
          kind: {
            type: Type.STRING,
            enum: [
              "room_door",
              "main_entrance",
              "elevator",
              "stairs_regular",
              "stairs_emergency",
              "emergency_exit",
            ],
          },
          attached_room_temp_id: { type: Type.STRING, nullable: true },
          label: { type: Type.STRING, nullable: true },
          point_local_m: {
            type: Type.ARRAY,
            items: { type: Type.NUMBER },
          },
          door_width_m: { type: Type.NUMBER, nullable: true },
          confidence: { type: Type.NUMBER },
        },
      },
    },
  },
};

export class GeminiMultiFrameAdapter implements MultiFrameReconstructorProvider {
  readonly name = "gemini_360";

  constructor(
    private readonly apiKey: string,
    private readonly modelName = "gemini-3.5-flash",
    private readonly timeoutMs = 55_000,
    private readonly useVertex = false,
  ) {}

  isConfigured(): boolean {
    return Boolean(this.apiKey && this.apiKey.trim().length > 8);
  }

  get isVertexExpressMode(): boolean {
    return this.useVertex;
  }

  async reconstructFromFrames(frames: ReconstructFrame[]): Promise<CameraScanInput> {
    if (!this.isConfigured()) {
      throw new VisionExtractionError("GEMINI_API_KEY is missing.", this.name, false, 503);
    }

    const ai = this.useVertex
      ? new GoogleGenAI({ apiKey: this.apiKey.trim(), vertexai: true })
      : new GoogleGenAI({ apiKey: this.apiKey.trim() });

    const parts: Array<
      { inlineData: { mimeType: string; data: string } } | { text: string }
    > = [];

    for (const f of frames) {
      const compact = await sharp(f.buffer, { limitInputPixels: 64_000_000, failOn: "error" })
        .rotate()
        .resize(768, 768, { fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toBuffer();
      parts.push({
        text: `Frame ${f.meta.index}: compass yaw=${f.meta.yaw_deg.toFixed(1)} deg, pitch=${f.meta.pitch_deg.toFixed(1)} deg, camera_height=${f.meta.camera_height_m.toFixed(2)} m`,
      });
      parts.push({
        inlineData: { mimeType: "image/jpeg", data: compact.toString("base64") },
      });
    }

    parts.push({
      text: [
        "You are an indoor spatial layout estimator analyzing sequential 360-degree room sweep photos from a standing person at local origin (0, 0).",
        "Coordinate system: +X is East (yaw 90 deg), +Y is North (yaw 0 deg), in real-world meters.",
        "Estimate the enclosed room polygon(s) visible around the viewer in meters using physical architectural priors such as standard door width 0.9 m and door height 2.1 m when explicit laser measurements are absent.",
        "Also locate every visible doorway (kind='room_door' attached to room temp_id), main entrance, elevator, regular stairs, or emergency stairs in local (x_m, y_m).",
        "Never invent room names: only fill code/name if a door sign or placard is actually legible in one of the frames, otherwise set them to null.",
        "Return strict JSON matching the schema with realistic confidence scores in [0.0, 1.0].",
      ].join("\n"),
    });

    const models = buildGeminiModelChain(this.modelName);
    let lastErr: unknown = null;

    for (const model of models) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: [{ role: "user", parts }],
          config: {
            temperature: 0.1,
            responseMimeType: "application/json",
            responseSchema: MULTI_FRAME_LAYOUT_SCHEMA,
            abortSignal: AbortSignal.timeout(this.timeoutMs),
          },
        });

        if (!response.text) {
          throw new VisionExtractionError("Gemini 360 reconstruct returned empty body.", this.name, false, 502);
        }

        const raw = JSON.parse(response.text) as Record<string, unknown>;
        return CameraScanInputSchema.parse({
          mode: "replace",
          compass_north_deg: frames[0]?.meta.yaw_deg ?? 0,
          capture_source: "camera_360_ai",
          rooms: raw.rooms ?? [],
          openings_and_facilities: raw.openings_and_facilities ?? [],
          corridor_centerlines_m: [],
        });
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (/404|429|500|502|503|504|NOT_FOUND|UNAVAILABLE|no longer available/i.test(msg)) {
          continue;
        }
        break;
      }
    }

    const message = lastErr instanceof Error ? lastErr.message : String(lastErr);
    throw new VisionExtractionError(message, this.name, false, 502);
  }
}

export class MultiFrameOrchestrator {
  constructor(private readonly providers: MultiFrameReconstructorProvider[]) {}

  configuredProviders(): string[] {
    return this.providers.filter((p) => p.isConfigured()).map((p) => p.name);
  }

  async reconstruct(
    frames: ReconstructFrame[],
    preferredProvider?: string,
  ): Promise<{ providerUsed: string; scan: CameraScanInput }> {
    const active = this.providers.filter((p) => p.isConfigured());
    if (active.length === 0) {
      throw new VisionExtractionError(
        "No multi-frame camera reconstruction provider is configured.",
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
    for (const p of ordered) {
      try {
        const scan = await p.reconstructFromFrames(frames);
        return { providerUsed: p.name, scan };
      } catch (err) {
        errors.push(`${p.name}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    throw new VisionExtractionError(
      `All multi-frame reconstruction providers failed. Details: ${errors.join(" | ")}`,
      ordered.map((p) => p.name).join(","),
      false,
      502,
    );
  }
}
