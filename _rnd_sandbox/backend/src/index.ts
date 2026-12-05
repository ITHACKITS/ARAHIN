import path from "node:path";
import { serve } from "@hono/node-server";
import { createApp } from "./app.js";
import { GeminiVisionAdapter } from "./core/vision/gemini-adapter.js";
import { postProcessVisionExtraction } from "./core/vision/graph-postprocessor.js";
import { DepthAnythingVggtWebhookAdapter } from "./core/vision/lab-gpu-adapter.js";
import {
  GeminiMultiFrameAdapter,
  MultiFrameOrchestrator,
} from "./core/vision/multi-frame-reconstructor.js";
import { FallbackVisionOrchestrator } from "./core/vision/provider.js";
import { QwenVisionAdapter } from "./core/vision/qwen-adapter.js";
import { SpatialRepository } from "./db/repository.js";

const PORT = Number(process.env.BACKEND_PORT ?? 8088);
const DATABASE_URL =
  process.env.DATABASE_URL ??
  "postgresql://arahin_user:arahin_local_rnd_pw@127.0.0.1:5438/arahin_spatial";
const UPLOAD_DIR =
  process.env.UPLOAD_DIR ?? path.resolve(process.cwd(), "../data/uploads");
const ALLOWED_ORIGINS =
  process.env.ALLOWED_ORIGINS ??
  "http://localhost:3000,http://127.0.0.1:3000,https://*.vercel.app";

async function startServer() {
  const repo = new SpatialRepository(DATABASE_URL);
  for (let attempt = 1; attempt <= 10; attempt++) {
    try {
      await repo.migrate();
      break;
    } catch (err) {
      if (attempt === 10) throw err;
      await new Promise((r) => setTimeout(r, 1500));
    }
  }

  const geminiApiKey = process.env.GEMINI_API_KEY ?? "";
  const geminiModel = process.env.GEMINI_VISION_MODEL ?? "gemini-3.5-flash";
  const geminiUseVertex = process.env.GEMINI_USE_VERTEX === "true";

  const gemini = new GeminiVisionAdapter(geminiApiKey, geminiModel, 45_000, 1, geminiUseVertex);
  const qwen = new QwenVisionAdapter(
    process.env.DASHSCOPE_API_KEY ?? "",
    process.env.DASHSCOPE_VISION_MODEL ?? "qwen-vl-max",
  );
  const orchestrator = new FallbackVisionOrchestrator([gemini, qwen]);

  const labGpuAdapter = new DepthAnythingVggtWebhookAdapter(
    process.env.LAB_GPU_RECONSTRUCT_URL ?? "",
    process.env.LAB_GPU_TOKEN,
  );
  const gemini360Adapter = new GeminiMultiFrameAdapter(geminiApiKey, geminiModel, 55_000, geminiUseVertex);
  const multiFrameOrchestrator = new MultiFrameOrchestrator([labGpuAdapter, gemini360Adapter]);

  const app = createApp({
    repo,
    uploadDir: UPLOAD_DIR,
    allowedOrigins: ALLOWED_ORIGINS,
    adminToken: process.env.ADMIN_API_TOKEN,
    requireStrictAuth: process.env.REQUIRE_ADMIN_TOKEN === "true",
    visionOrchestrator: orchestrator,
    postProcessExtraction: postProcessVisionExtraction,
    multiFrameOrchestrator,
    doorSignOcrProvider: gemini,
  });

  serve({ fetch: app.fetch, port: PORT }, (info) => {
    console.log(
      `[arahin-backend] listening on http://0.0.0.0:${info.port} | vision: ${orchestrator
        .configuredProviders()
        .join(",") || "none"} | multiframe: ${multiFrameOrchestrator
        .configuredProviders()
        .join(",") || "none"}`,
    );
  });
}

startServer().catch((err) => {
  console.error("[arahin-backend] fatal startup error:", err);
  process.exit(1);
});
