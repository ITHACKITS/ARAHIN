import { GoogleGenAI, Schema, Type } from "@google/genai";
import sharp from "sharp";
import { CanvasMeta, DoorSignOcrResult, DoorSignOcrResultSchema } from "../spatial/schemas.js";
import {
  FloorplanVisionProvider,
  RawVisionExtraction,
  RawVisionExtractionSchema,
  VisionExtractionError,
} from "./provider.js";

export interface DoorSignOcrProvider {
  readonly name: string;
  isConfigured(): boolean;
  extractDoorSign(imageBuffer: Buffer): Promise<DoorSignOcrResult>;
}

const DOOR_SIGN_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: ["category", "confidence"],
  properties: {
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
    confidence: { type: Type.NUMBER },
    raw_text: { type: Type.STRING, nullable: true },
  },
};

const GEMINI_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: ["rooms", "openings_and_facilities", "corridor_centerlines"],
  properties: {
    rooms: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["temp_id", "category", "polygon_px", "confidence"],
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
          polygon_px: {
            type: Type.ARRAY,
            items: {
              type: Type.ARRAY,
              items: { type: Type.NUMBER },
            },
          },
          confidence: { type: Type.NUMBER },
        },
      },
    },
    openings_and_facilities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["temp_id", "kind", "point_px", "confidence"],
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
          point_px: {
            type: Type.ARRAY,
            items: { type: Type.NUMBER },
          },
          width_px: { type: Type.NUMBER, nullable: true },
          confidence: { type: Type.NUMBER },
        },
      },
    },
    corridor_centerlines: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ["polyline_px", "confidence"],
        properties: {
          polyline_px: {
            type: Type.ARRAY,
            items: {
              type: Type.ARRAY,
              items: { type: Type.NUMBER },
            },
          },
          confidence: { type: Type.NUMBER },
        },
      },
    },
  },
};

export function buildVisionSystemPrompt(canvas: CanvasMeta): string {
  const minX = canvas.letterbox_pad_x_px;
  const maxX = canvas.width_px - canvas.letterbox_pad_x_px;
  const minY = canvas.letterbox_pad_y_px;
  const maxY = canvas.height_px - canvas.letterbox_pad_y_px;

  return [
    "You are a precise architectural floorplan spatial digitizer.",
    `The input image is exactly 1000x1000 pixels ([0,0] top-left, [1000,1000] bottom-right).`,
    `Active floorplan bounds excluding letterbox padding: X in [${minX}, ${maxX}], Y in [${minY}, ${maxY}].`,
    "Rules:",
    "1. Extract every enclosed room polygon (excluding open walkable corridors, lifts, and stairwells unless stairs/lifts are separate boxes—do NOT duplicate lifts/stairs as navigable rooms if already in openings_and_facilities, or mark utility).",
    "2. Never hallucinate room names: if no text label is legible inside a room, set name and code to null and category to 'unknown'.",
    "3. Extract every doorway gap or door arc on room walls as kind='room_door' with attached_room_temp_id matching the room temp_id.",
    "4. Extract building main entrances as 'main_entrance', elevators/lifts as 'elevator', regular stairs as 'stairs_regular', and emergency stairs/exits as 'stairs_emergency' or 'emergency_exit'.",
    "5. Trace continuous walkable corridor centerlines along the middle of every hallway so doors, entrances, lifts, and stairs can connect to them.",
    "6. Provide realistic confidence scores in [0.0, 1.0].",
  ].join("\n");
}

function isTransientOrModelFallbackError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /404|429|500|502|503|504|NOT_FOUND|UNAVAILABLE|no longer available|ECONNRESET|ETIMEDOUT|fetch failed/i.test(
    msg,
  );
}

const DEFAULT_GEMINI_FALLBACK_MODELS = [
  "gemini-3.5-flash",
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash-lite",
] as const;

export function buildGeminiModelChain(primaryModel: string): string[] {
  const list = [primaryModel.trim(), ...DEFAULT_GEMINI_FALLBACK_MODELS].filter(Boolean);
  return Array.from(new Set(list));
}

export class GeminiVisionAdapter implements FloorplanVisionProvider, DoorSignOcrProvider {
  readonly name = "gemini";

  constructor(
    private readonly apiKey: string,
    private readonly modelName = "gemini-3.5-flash",
    private readonly timeoutMs = 45_000,
    private readonly maxRetries = 1,
    private readonly useVertex = false,
  ) {}

  isConfigured(): boolean {
    return Boolean(this.apiKey && this.apiKey.trim().length > 8);
  }

  get isVertexExpressMode(): boolean {
    return this.useVertex;
  }

  private createClient(): GoogleGenAI {
    return this.useVertex
      ? new GoogleGenAI({ apiKey: this.apiKey.trim(), vertexai: true })
      : new GoogleGenAI({ apiKey: this.apiKey.trim() });
  }

  async extractDoorSign(imageBuffer: Buffer): Promise<DoorSignOcrResult> {
    if (!this.isConfigured()) {
      throw new VisionExtractionError("GEMINI_API_KEY is missing.", this.name, false, 503);
    }

    const resized = await sharp(imageBuffer, { limitInputPixels: 64_000_000, failOn: "error" })
      .rotate()
      .resize(768, 768, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 85 })
      .toBuffer();

    const ai = this.createClient();
    const models = buildGeminiModelChain(this.modelName);
    let lastErr: unknown = null;

    for (const model of models) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: [
            {
              role: "user",
              parts: [
                { inlineData: { mimeType: "image/jpeg", data: resized.toString("base64") } },
                {
                  text: [
                    "Read the Indonesian or English room door plaque/sign visible in this photo.",
                    "Extract room code (e.g. R-402, Lab 1), clean room name (e.g. Ruang Kelas 402, Mushola, Toilet), best matching category, raw_text, and confidence [0..1].",
                    "Never guess or invent text: if no sign text is legible, return code=null, name=null, raw_text=null, category='unknown', confidence=0.",
                  ].join("\n"),
                },
              ],
            },
          ],
          config: {
            temperature: 0.1,
            responseMimeType: "application/json",
            responseSchema: DOOR_SIGN_SCHEMA,
            abortSignal: AbortSignal.timeout(20_000),
          },
        });

        if (!response.text) {
          throw new VisionExtractionError("Empty door sign OCR response.", this.name, false, 502);
        }
        return DoorSignOcrResultSchema.parse(JSON.parse(response.text));
      } catch (err) {
        lastErr = err;
        if (isTransientOrModelFallbackError(err)) continue;
        break;
      }
    }

    const message = lastErr instanceof Error ? lastErr.message : String(lastErr);
    throw new VisionExtractionError(message, this.name, isTransientOrModelFallbackError(lastErr), 502);
  }

  async extractFloorplan(imagePngBuffer: Buffer, canvas: CanvasMeta): Promise<RawVisionExtraction> {
    if (!this.isConfigured()) {
      throw new VisionExtractionError("GEMINI_API_KEY is missing.", this.name, false, 503);
    }

    const ai = this.createClient();
    const base64Img = imagePngBuffer.toString("base64");
    const promptText = buildVisionSystemPrompt(canvas);
    const models = buildGeminiModelChain(this.modelName);

    let lastErr: unknown = null;
    for (const model of models) {
      for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents: [
              {
                role: "user",
                parts: [
                  { inlineData: { mimeType: "image/png", data: base64Img } },
                  { text: promptText },
                ],
              },
            ],
            config: {
              temperature: 0.1,
              responseMimeType: "application/json",
              responseSchema: GEMINI_RESPONSE_SCHEMA,
              abortSignal: AbortSignal.timeout(this.timeoutMs),
            },
          });

          const text = response.text;
          if (!text) {
            throw new VisionExtractionError("Gemini returned an empty response.", this.name, false, 502);
          }
          const parsedJson = JSON.parse(text);
          return RawVisionExtractionSchema.parse(parsedJson);
        } catch (err) {
          lastErr = err;
          if (attempt < this.maxRetries && isTransientOrModelFallbackError(err)) {
            const delayMs = 600 * Math.pow(2, attempt);
            await new Promise((r) => setTimeout(r, delayMs));
            continue;
          }
          break;
        }
      }
      if (!isTransientOrModelFallbackError(lastErr)) break;
    }

    const message = lastErr instanceof Error ? lastErr.message : String(lastErr);
    throw new VisionExtractionError(message, this.name, isTransientOrModelFallbackError(lastErr), 502);
  }
}
