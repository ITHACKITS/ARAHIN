import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { Hono } from "hono";
import { ZodError } from "zod";
import { stitchCameraScanToFloor } from "./core/spatial/camera-stitcher.js";
import { computeCalibration } from "./core/spatial/projection.js";
import {
  BuildingSchema,
  CalibrationInputSchema,
  CameraFrameMetaSchema,
  CameraScanInputSchema,
  CreateBuildingInputSchema,
  FloorDraft,
  FloorDraftSchema,
  NavigationGraph,
  RoomDraft,
  UpdateFloorDraftInputSchema,
} from "./core/spatial/schemas.js";
import { recomputeAndValidateFloor } from "./core/spatial/topology-validator.js";
import { DoorSignOcrProvider } from "./core/vision/gemini-adapter.js";
import {
  ImageTooLargeError,
  UnsupportedImageError,
  detectSafeImageMime,
  preprocessFloorplanImage,
} from "./core/vision/image-preprocessor.js";
import { MultiFrameOrchestrator, ReconstructFrame } from "./core/vision/multi-frame-reconstructor.js";
import {
  FallbackVisionOrchestrator,
  RawVisionExtraction,
  VisionExtractionError,
} from "./core/vision/provider.js";
import { z } from "zod";
import { SpatialRepository } from "./db/repository.js";
import {
  SlidingWindowRateLimiter,
  createAdminAuthMiddleware,
  createCorsAndSecurityHeaders,
} from "./middleware/security.js";

export type PostProcessFn = (
  floorId: string,
  raw: RawVisionExtraction,
  canvas: FloorDraft["canvas"],
) => { rooms: RoomDraft[]; navigation_graph: NavigationGraph };

export interface AppDependencies {
  repo: SpatialRepository;
  uploadDir: string;
  allowedOrigins: string;
  adminToken?: string;
  requireStrictAuth?: boolean;
  visionOrchestrator?: FallbackVisionOrchestrator;
  postProcessExtraction?: PostProcessFn;
  multiFrameOrchestrator?: MultiFrameOrchestrator;
  doorSignOcrProvider?: DoorSignOcrProvider;
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "gedung";
}

export function createApp(deps: AppDependencies): Hono {
  const app = new Hono();
  const extractingLocks = new Set<string>();
  const extractLimiter = new SlidingWindowRateLimiter(5, 60_000);
  const ocrLimiter = new SlidingWindowRateLimiter(15, 60_000);

  app.use("*", createCorsAndSecurityHeaders(deps.allowedOrigins));
  app.use("/api/v1/buildings/*", createAdminAuthMiddleware(deps.adminToken, Boolean(deps.requireStrictAuth)));

  app.onError((err, c) => {
    if (err instanceof ZodError) {
      return c.json(
        {
          error: "VALIDATION_ERROR",
          details: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
        },
        400,
      );
    }
    if (err instanceof UnsupportedImageError) {
      return c.json({ error: "UNSUPPORTED_MEDIA_TYPE", message: err.message }, 415);
    }
    if (err instanceof ImageTooLargeError) {
      return c.json({ error: "PAYLOAD_TOO_LARGE", message: err.message }, 413);
    }
    if (err instanceof VisionExtractionError) {
      return c.json(
        { error: "VISION_EXTRACTION_FAILED", provider: err.providerName, message: err.message },
        err.statusCode as 502 | 503,
      );
    }
    return c.json(
      { error: "INTERNAL_ERROR", message: err instanceof Error ? err.message : "Unexpected error" },
      500,
    );
  });

  app.get("/api/v1/health", async (c) => {
    try {
      const dbOk = await deps.repo.ping();
      return c.json({
        status: dbOk ? "ok" : "degraded",
        db: dbOk,
        vision_providers: deps.visionOrchestrator?.configuredProviders() ?? [],
        multiframe_providers: deps.multiFrameOrchestrator?.configuredProviders() ?? [],
      });
    } catch {
      return c.json({ status: "error", db: false }, 503);
    }
  });

  app.get("/api/v1/buildings", async (c) => {
    const buildings = await deps.repo.listBuildings();
    return c.json({ buildings });
  });

  app.post("/api/v1/buildings", async (c) => {
    const body = CreateBuildingInputSchema.parse(await c.req.json());
    const baseSlug = body.slug ?? slugify(body.name);
    const existing = await deps.repo.getBuildingBySlug(baseSlug);
    const finalSlug = existing ? `${baseSlug}-${crypto.randomBytes(2).toString("hex")}` : baseSlug;

    const building = BuildingSchema.parse({
      ...body,
      id: `bld_${crypto.randomUUID().slice(0, 8)}`,
      slug: finalSlug,
    });
    const saved = await deps.repo.createBuilding(building);
    return c.json({ building: saved }, 201);
  });

  app.get("/api/v1/buildings/:buildingId", async (c) => {
    const buildingId = c.req.param("buildingId");
    const building = await deps.repo.getBuildingById(buildingId);
    if (!building) return c.json({ error: "NOT_FOUND", message: "Building not found." }, 404);
    const floors = await deps.repo.listFloorSummaries(buildingId);
    return c.json({ building, floors });
  });

  app.post("/api/v1/buildings/:buildingId/floors/upload", async (c) => {
    const buildingId = c.req.param("buildingId");
    const building = await deps.repo.getBuildingById(buildingId);
    if (!building) return c.json({ error: "NOT_FOUND", message: "Building not found." }, 404);

    const formData = await c.req.formData();
    const fileEntry = formData.get("file");
    if (!(fileEntry instanceof File)) {
      return c.json({ error: "BAD_REQUEST", message: "Form field 'file' is required." }, 400);
    }

    const floorNumberRaw = Number(formData.get("floor_number") ?? 1);
    if (!Number.isInteger(floorNumberRaw) || floorNumberRaw < -10 || floorNumberRaw > 200) {
      return c.json({ error: "BAD_REQUEST", message: "Invalid floor_number." }, 400);
    }
    const floorLabel = String(formData.get("floor_label") ?? `Lantai ${floorNumberRaw}`).slice(0, 80);
    const elevationM = Number(formData.get("elevation_m") ?? Math.max(0, (floorNumberRaw - 1) * 3.5));

    const rawBuf = Buffer.from(await fileEntry.arrayBuffer());
    const processed = await preprocessFloorplanImage(rawBuf);

    await fs.mkdir(deps.uploadDir, { recursive: true });
    const existingFloor = await deps.repo.getFloorByNumber(buildingId, floorNumberRaw);
    const floorId = existingFloor?.id ?? `fl_${crypto.randomUUID().slice(0, 8)}`;
    const imageFilename = `${crypto.randomUUID()}.png`;
    await fs.writeFile(path.join(deps.uploadDir, imageFilename), processed.pngBuffer);

    const initialDraft = FloorDraftSchema.parse({
      id: floorId,
      building_id: buildingId,
      floor_number: floorNumberRaw,
      floor_label: floorLabel,
      elevation_m: Number.isFinite(elevationM) ? elevationM : 0,
      status: "uploaded",
      canvas: {
        width_px: processed.widthPx,
        height_px: processed.heightPx,
        letterbox_pad_x_px: processed.letterboxPadXPx,
        letterbox_pad_y_px: processed.letterboxPadYPx,
        effective_width_px: processed.effectiveWidthPx,
        effective_height_px: processed.effectiveHeightPx,
        image_url: `/api/v1/buildings/${buildingId}/floors/${floorId}/image`,
      },
      calibration: null,
      rooms: [],
      navigation_graph: { nodes: [], edges: [] },
    });

    const validated = recomputeAndValidateFloor(building, initialDraft);
    const saved = await deps.repo.upsertFloorDraft(validated, imageFilename);
    return c.json({ floor: saved }, 201);
  });

  app.get("/api/v1/buildings/:buildingId/floors/:floorId/image", async (c) => {
    const buildingId = c.req.param("buildingId");
    const floorId = c.req.param("floorId");
    const record = await deps.repo.getFloorRecord(buildingId, floorId);
    if (!record) return c.json({ error: "NOT_FOUND", message: "Floor image not found." }, 404);

    // Prevent path traversal by forcing basename resolution inside uploadDir.
    const safeName = path.basename(record.imageFilename);
    const fullPath = path.join(deps.uploadDir, safeName);
    try {
      const buf = await fs.readFile(fullPath);
      c.header("Content-Type", "image/png");
      c.header("Cross-Origin-Resource-Policy", "cross-origin");
      c.header("Cache-Control", "private, max-age=300");
      return c.body(buf);
    } catch {
      return c.json({ error: "NOT_FOUND", message: "Image file missing on disk." }, 404);
    }
  });

  app.get("/api/v1/buildings/:buildingId/floors/:floorId", async (c) => {
    const buildingId = c.req.param("buildingId");
    const floorId = c.req.param("floorId");
    const record = await deps.repo.getFloorRecord(buildingId, floorId);
    if (!record) return c.json({ error: "NOT_FOUND", message: "Floor not found." }, 404);
    return c.json({ floor: record.draft });
  });

  app.put("/api/v1/buildings/:buildingId/floors/:floorId/calibration", async (c) => {
    const buildingId = c.req.param("buildingId");
    const floorId = c.req.param("floorId");
    const building = await deps.repo.getBuildingById(buildingId);
    const record = await deps.repo.getFloorRecord(buildingId, floorId);
    if (!building || !record) {
      return c.json({ error: "NOT_FOUND", message: "Building or floor not found." }, 404);
    }

    const input = CalibrationInputSchema.parse(await c.req.json());
    let calibration;
    try {
      calibration = computeCalibration(input);
    } catch (e) {
      return c.json(
        { error: "INVALID_CALIBRATION", message: e instanceof Error ? e.message : "Bad calibration" },
        400,
      );
    }

    const lookup = await deps.repo.getBuildingNodeFloorLookup(buildingId);
    const nextStatus = record.draft.status === "published" ? "draft_review" : record.draft.status;
    const updated = recomputeAndValidateFloor(
      building,
      { ...record.draft, status: nextStatus, calibration },
      lookup,
    );
    const saved = await deps.repo.saveFloorDraft(updated, false);
    return c.json({ floor: saved });
  });

  app.post("/api/v1/buildings/:buildingId/floors/:floorId/extract", async (c) => {
    const buildingId = c.req.param("buildingId");
    const floorId = c.req.param("floorId");

    if (extractingLocks.has(floorId)) {
      return c.json(
        { error: "EXTRACTION_IN_PROGRESS", message: "Vision extraction is already running for this floor." },
        409,
      );
    }

    const clientIp = c.req.header("x-forwarded-for") ?? "local";
    if (!extractLimiter.allow(clientIp)) {
      return c.json(
        { error: "RATE_LIMITED", message: "Maximum 5 Vision AI extractions per minute allowed." },
        429,
      );
    }

    const building = await deps.repo.getBuildingById(buildingId);
    const record = await deps.repo.getFloorRecord(buildingId, floorId);
    if (!building || !record) {
      return c.json({ error: "NOT_FOUND", message: "Building or floor not found." }, 404);
    }
    if (!deps.visionOrchestrator || !deps.postProcessExtraction) {
      return c.json({ error: "SERVICE_UNAVAILABLE", message: "Vision AI pipeline not attached." }, 503);
    }

    let preferredProvider: string | undefined;
    try {
      const body = await c.req.json();
      if (body && typeof body.provider === "string") preferredProvider = body.provider;
    } catch {
      // Empty JSON body is fine.
    }

    const safeName = path.basename(record.imageFilename);
    const imgBuf = await fs.readFile(path.join(deps.uploadDir, safeName));

    extractingLocks.add(floorId);
    const startedMs = Date.now();
    await deps.repo.saveFloorDraft({ ...record.draft, status: "extracting" }, false);

    try {
      const { providerUsed, extraction } = await deps.visionOrchestrator.extract(
        imgBuf,
        record.draft.canvas,
        preferredProvider,
      );
      const assembled = deps.postProcessExtraction(floorId, extraction, record.draft.canvas);
      const lookup = await deps.repo.getBuildingNodeFloorLookup(buildingId);
      const validated = recomputeAndValidateFloor(
        building,
        {
          ...record.draft,
          status: "draft_review",
          rooms: assembled.rooms,
          navigation_graph: assembled.navigation_graph,
        },
        lookup,
      );
      const saved = await deps.repo.saveFloorDraft(validated, false);
      return c.json({
        provider_used: providerUsed,
        latency_ms: Date.now() - startedMs,
        floor: saved,
      });
    } catch (err) {
      await deps.repo.saveFloorDraft({ ...record.draft, status: "extraction_failed" }, false);
      throw err;
    } finally {
      extractingLocks.delete(floorId);
    }
  });

  app.put("/api/v1/buildings/:buildingId/floors/:floorId/draft", async (c) => {
    const buildingId = c.req.param("buildingId");
    const floorId = c.req.param("floorId");
    const building = await deps.repo.getBuildingById(buildingId);
    const record = await deps.repo.getFloorRecord(buildingId, floorId);
    if (!building || !record) {
      return c.json({ error: "NOT_FOUND", message: "Building or floor not found." }, 404);
    }

    const input = UpdateFloorDraftInputSchema.parse(await c.req.json());
    const lookup = await deps.repo.getBuildingNodeFloorLookup(buildingId);
    const updated = recomputeAndValidateFloor(
      building,
      {
        ...record.draft,
        status: "draft_review",
        floor_label: input.floor_label ?? record.draft.floor_label,
        elevation_m: input.elevation_m ?? record.draft.elevation_m,
        rooms: input.rooms,
        navigation_graph: input.navigation_graph,
      },
      lookup,
    );
    const saved = await deps.repo.saveFloorDraft(updated, false);
    return c.json({ floor: saved });
  });

  app.post("/api/v1/buildings/:buildingId/floors/:floorId/publish", async (c) => {
    const buildingId = c.req.param("buildingId");
    const floorId = c.req.param("floorId");
    const building = await deps.repo.getBuildingById(buildingId);
    const record = await deps.repo.getFloorRecord(buildingId, floorId);
    if (!building || !record) {
      return c.json({ error: "NOT_FOUND", message: "Building or floor not found." }, 404);
    }

    const lookup = await deps.repo.getBuildingNodeFloorLookup(buildingId);
    const validated = recomputeAndValidateFloor(building, record.draft, lookup);

    if (!validated.validation.is_publishable) {
      await deps.repo.saveFloorDraft(validated, false);
      return c.json(
        {
          error: "TOPOLOGY_VALIDATION_FAILED",
          message: "Floor cannot be published until all blocking topology errors are resolved.",
          validation: validated.validation,
        },
        422,
      );
    }

    const publishedFloor: FloorDraft = { ...validated, status: "published" };
    const saved = await deps.repo.saveFloorDraft(publishedFloor, true);
    return c.json({ floor: saved });
  });

  app.post("/api/v1/buildings/:buildingId/floors/:floorId/camera-scan", async (c) => {
    const buildingId = c.req.param("buildingId");
    const requestedFloorId = c.req.param("floorId");
    const building = await deps.repo.getBuildingById(buildingId);
    if (!building) return c.json({ error: "NOT_FOUND", message: "Building not found." }, 404);

    const input = CameraScanInputSchema.parse(await c.req.json());

    let existingFloor: FloorDraft | null = null;
    let resolvedFloorId = requestedFloorId;
    let floorNumber = input.floor_number ?? 1;
    let floorLabel = input.floor_label ?? `Lantai ${floorNumber}`;

    if (requestedFloorId === "new") {
      const byNum = await deps.repo.getFloorByNumber(buildingId, floorNumber);
      if (byNum) {
        const rec = await deps.repo.getFloorRecord(buildingId, byNum.id);
        existingFloor = rec?.draft ?? null;
        resolvedFloorId = byNum.id;
        floorLabel = input.floor_label ?? existingFloor?.floor_label ?? floorLabel;
      } else {
        resolvedFloorId = `fl_${crypto.randomUUID().slice(0, 8)}`;
      }
    } else {
      const rec = await deps.repo.getFloorRecord(buildingId, requestedFloorId);
      if (!rec) return c.json({ error: "NOT_FOUND", message: "Floor not found." }, 404);
      existingFloor = rec.draft;
      floorNumber = input.floor_number ?? rec.draft.floor_number;
      floorLabel = input.floor_label ?? rec.draft.floor_label;
    }

    const lookup = await deps.repo.getBuildingNodeFloorLookup(buildingId);
    const stitched = await stitchCameraScanToFloor(
      building,
      resolvedFloorId,
      floorNumber,
      floorLabel,
      existingFloor,
      input,
      lookup,
    );

    await fs.mkdir(deps.uploadDir, { recursive: true });
    const imageFilename = `${crypto.randomUUID()}.png`;
    await fs.writeFile(path.join(deps.uploadDir, imageFilename), stitched.backgroundPng);
    const saved = await deps.repo.upsertFloorDraft(stitched.floor, imageFilename);
    return c.json({ floor: saved }, 201);
  });

  app.post("/api/v1/buildings/:buildingId/floors/:floorId/camera-reconstruct", async (c) => {
    const buildingId = c.req.param("buildingId");
    const requestedFloorId = c.req.param("floorId");
    const clientIp = c.req.header("x-forwarded-for") ?? "local";
    if (!extractLimiter.allow(clientIp)) {
      return c.json(
        { error: "RATE_LIMITED", message: "Maximum 5 camera reconstructions per minute allowed." },
        429,
      );
    }

    const building = await deps.repo.getBuildingById(buildingId);
    if (!building) return c.json({ error: "NOT_FOUND", message: "Building not found." }, 404);
    if (!deps.multiFrameOrchestrator) {
      return c.json(
        { error: "SERVICE_UNAVAILABLE", message: "Multi-frame reconstructor is not attached." },
        503,
      );
    }

    const formData = await c.req.formData();
    const fileEntries = formData
      .getAll("frames")
      .filter((v): v is Exclude<typeof v, string> => typeof v !== "string");
    if (fileEntries.length < 4 || fileEntries.length > 8) {
      return c.json(
        {
          error: "BAD_REQUEST",
          message: "camera-reconstruct requires between 4 and 8 sweep photos in 'frames'.",
        },
        400,
      );
    }

    const metaRaw = String(formData.get("frames_meta") ?? "[]");
    const parsedMetas = z.array(CameraFrameMetaSchema).parse(JSON.parse(metaRaw));
    if (parsedMetas.length !== fileEntries.length) {
      return c.json(
        { error: "BAD_REQUEST", message: "frames_meta length must match uploaded frames count." },
        400,
      );
    }

    const frames: ReconstructFrame[] = [];
    for (let i = 0; i < fileEntries.length; i++) {
      const buf = Buffer.from(await fileEntries[i].arrayBuffer());
      if (buf.byteLength > 3 * 1024 * 1024) {
        throw new ImageTooLargeError(`Frame ${i} exceeds the 3 MB per-frame limit.`);
      }
      detectSafeImageMime(buf);
      frames.push({ buffer: buf, meta: parsedMetas[i] });
    }

    const preferredProvider = formData.get("provider") ? String(formData.get("provider")) : undefined;
    const modeRaw = formData.get("mode") === "append_via_door" ? "append_via_door" : "replace";
    const floorNumRaw = Number(formData.get("floor_number") ?? 1);
    const floorLabelRaw = String(formData.get("floor_label") ?? `Lantai ${floorNumRaw}`).slice(0, 80);

    let existingFloor: FloorDraft | null = null;
    let resolvedFloorId = requestedFloorId;
    let floorNumber = Number.isInteger(floorNumRaw) ? floorNumRaw : 1;
    let floorLabel = floorLabelRaw;

    if (requestedFloorId === "new") {
      const byNum = await deps.repo.getFloorByNumber(buildingId, floorNumber);
      if (byNum) {
        const rec = await deps.repo.getFloorRecord(buildingId, byNum.id);
        existingFloor = rec?.draft ?? null;
        resolvedFloorId = byNum.id;
      } else {
        resolvedFloorId = `fl_${crypto.randomUUID().slice(0, 8)}`;
      }
    } else {
      const rec = await deps.repo.getFloorRecord(buildingId, requestedFloorId);
      if (!rec) return c.json({ error: "NOT_FOUND", message: "Floor not found." }, 404);
      existingFloor = rec.draft;
      floorNumber = rec.draft.floor_number;
      floorLabel = rec.draft.floor_label;
    }

    const startedMs = Date.now();
    const { providerUsed, scan } = await deps.multiFrameOrchestrator.reconstruct(
      frames,
      preferredProvider,
    );
    const lookup = await deps.repo.getBuildingNodeFloorLookup(buildingId);
    const stitched = await stitchCameraScanToFloor(
      building,
      resolvedFloorId,
      floorNumber,
      floorLabel,
      existingFloor,
      { ...scan, mode: modeRaw },
      lookup,
    );

    await fs.mkdir(deps.uploadDir, { recursive: true });
    const imageFilename = `${crypto.randomUUID()}.png`;
    await fs.writeFile(path.join(deps.uploadDir, imageFilename), stitched.backgroundPng);
    const saved = await deps.repo.upsertFloorDraft(stitched.floor, imageFilename);

    return c.json(
      {
        provider_used: providerUsed,
        latency_ms: Date.now() - startedMs,
        floor: saved,
      },
      201,
    );
  });

  app.post("/api/v1/vision/door-sign-ocr", async (c) => {
    const clientIp = c.req.header("x-forwarded-for") ?? "local";
    if (!ocrLimiter.allow(clientIp)) {
      return c.json({ error: "RATE_LIMITED", message: "Too many door-sign OCR requests." }, 429);
    }
    if (!deps.doorSignOcrProvider || !deps.doorSignOcrProvider.isConfigured()) {
      return c.json(
        { error: "SERVICE_UNAVAILABLE", message: "Door-sign OCR provider is not configured." },
        503,
      );
    }

    const formData = await c.req.formData();
    const fileEntry = formData.get("file");
    if (!(fileEntry instanceof File)) {
      return c.json({ error: "BAD_REQUEST", message: "Form field 'file' is required." }, 400);
    }
    const buf = Buffer.from(await fileEntry.arrayBuffer());
    detectSafeImageMime(buf);

    const startedMs = Date.now();
    const sign = await deps.doorSignOcrProvider.extractDoorSign(buf);
    return c.json({
      provider_used: deps.doorSignOcrProvider.name,
      latency_ms: Date.now() - startedMs,
      sign,
    });
  });

  app.get("/api/v1/public/buildings/:slug/bundle", async (c) => {
    const slug = c.req.param("slug");
    const building = await deps.repo.getBuildingBySlug(slug);
    if (!building) return c.json({ error: "NOT_FOUND", message: "Building not found." }, 404);

    const publishedFloors = await deps.repo.listPublishedFloors(building.id);
    return c.json({
      schema_version: "1.0.0",
      building,
      floors: publishedFloors.map((f) => ({
        id: f.id,
        floor_number: f.floor_number,
        floor_label: f.floor_label,
        elevation_m: f.elevation_m,
        rooms: f.rooms.map((r) => ({
          id: r.id,
          code: r.code,
          name: r.name,
          category: r.category,
          aliases: r.aliases,
          is_navigable: r.is_navigable,
        })),
        navigation_graph: f.navigation_graph,
        geojson: f.geojson,
      })),
    });
  });

  return app;
}
