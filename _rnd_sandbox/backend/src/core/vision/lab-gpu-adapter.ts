import { CameraScanInput, CameraScanInputSchema } from "../spatial/schemas.js";
import { MultiFrameReconstructorProvider, ReconstructFrame } from "./multi-frame-reconstructor.js";
import { VisionExtractionError } from "./provider.js";

/**
 * Optional webhook hook for a Lab GPU Python microservice running strictly open-source
 * commercial-safe pipelines (e.g. ByteDance-Seed/Depth-Anything-3 Apache-2.0 or
 * MIT-SPARK/VGGT-SLAM BSD-2-Clause + Open3D MIT plane slicer).
 * Non-commercial CC-BY-NC-4.0 weights/datasets (CubiCasa5k, SpatialLM encoder) are prohibited.
 */
export class DepthAnythingVggtWebhookAdapter implements MultiFrameReconstructorProvider {
  readonly name = "lab_gpu_depth_vggt";

  constructor(
    private readonly webhookUrl: string,
    private readonly sharedSecret?: string,
    private readonly timeoutMs = 90_000,
  ) {}

  isConfigured(): boolean {
    return Boolean(this.webhookUrl && /^https?:\/\//i.test(this.webhookUrl.trim()));
  }

  async reconstructFromFrames(frames: ReconstructFrame[]): Promise<CameraScanInput> {
    if (!this.isConfigured()) {
      throw new VisionExtractionError("LAB_GPU_RECONSTRUCT_URL is not configured.", this.name, false, 503);
    }

    const form = new FormData();
    form.append("frames_meta", JSON.stringify(frames.map((f) => f.meta)));
    frames.forEach((f, idx) => {
      form.append("frames", new Blob([f.buffer], { type: "image/jpeg" }), `frame_${idx}.jpg`);
    });

    const headers: Record<string, string> = {};
    if (this.sharedSecret) {
      headers["x-lab-gpu-token"] = this.sharedSecret;
    }

    const res = await fetch(this.webhookUrl.trim(), {
      method: "POST",
      headers,
      body: form,
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new VisionExtractionError(
        `Lab GPU webhook HTTP ${res.status}: ${txt.slice(0, 200)}`,
        this.name,
        res.status >= 500,
        502,
      );
    }

    const payload = (await res.json()) as Record<string, unknown>;
    return CameraScanInputSchema.parse({
      ...payload,
      capture_source: "lab_gpu",
    });
  }
}
