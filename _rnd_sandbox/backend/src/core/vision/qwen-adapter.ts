import { CanvasMeta } from "../spatial/schemas.js";
import { buildVisionSystemPrompt } from "./gemini-adapter.js";
import {
  FloorplanVisionProvider,
  RawVisionExtraction,
  RawVisionExtractionSchema,
  VisionExtractionError,
} from "./provider.js";

export class QwenVisionAdapter implements FloorplanVisionProvider {
  readonly name = "qwen";

  constructor(
    private readonly apiKey: string,
    private readonly modelName = "qwen-vl-max",
    private readonly timeoutMs = 45_000,
    private readonly endpoint = "https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions",
  ) {}

  isConfigured(): boolean {
    return Boolean(this.apiKey && this.apiKey.trim().length > 8);
  }

  async extractFloorplan(imagePngBuffer: Buffer, canvas: CanvasMeta): Promise<RawVisionExtraction> {
    if (!this.isConfigured()) {
      throw new VisionExtractionError("DASHSCOPE_API_KEY is missing.", this.name, false, 503);
    }

    const base64Img = imagePngBuffer.toString("base64");
    const systemPrompt =
      buildVisionSystemPrompt(canvas) +
      "\nReturn strictly valid JSON with keys: rooms, openings_and_facilities, corridor_centerlines.";

    const res = await fetch(this.endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey.trim()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: this.modelName,
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: [
              { type: "image_url", image_url: { url: `data:image/png;base64,${base64Img}` } },
              { type: "text", text: "Extract the floorplan spatial structure into JSON." },
            ],
          },
        ],
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new VisionExtractionError(
        `DashScope HTTP ${res.status}: ${errBody.slice(0, 240)}`,
        this.name,
        res.status === 429 || res.status >= 500,
        502,
      );
    }

    const payload = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;
    if (!content) {
      throw new VisionExtractionError("Qwen-VL returned empty content.", this.name, false, 502);
    }
    return RawVisionExtractionSchema.parse(JSON.parse(content));
  }
}
