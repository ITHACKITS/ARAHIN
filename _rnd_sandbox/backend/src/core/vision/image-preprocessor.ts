import sharp from "sharp";

export class UnsupportedImageError extends Error {
  readonly statusCode = 415;
  constructor(message: string) {
    super(message);
    this.name = "UnsupportedImageError";
  }
}

export class ImageTooLargeError extends Error {
  readonly statusCode = 413;
  constructor(message: string) {
    super(message);
    this.name = "ImageTooLargeError";
  }
}

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_INPUT_PIXELS = 64_000_000; // 8000 x 8000 max
const TARGET_CANVAS_PX = 1000;

export type SafeImageMime = "image/png" | "image/jpeg" | "image/webp";

export function detectSafeImageMime(buf: Buffer): SafeImageMime {
  if (buf.byteLength > MAX_UPLOAD_BYTES) {
    throw new ImageTooLargeError("Floorplan image exceeds the 10 MB limit.");
  }
  if (buf.byteLength < 12) {
    throw new UnsupportedImageError("Uploaded file is too small or corrupted.");
  }
  // PNG signature: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }
  // JPEG signature: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  // WebP signature: RIFF....WEBP
  if (
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return "image/webp";
  }
  throw new UnsupportedImageError(
    "Only binary PNG, JPEG, and WebP floorplan images are accepted. SVG and other formats are rejected.",
  );
}

export interface PreprocessedFloorplan {
  pngBuffer: Buffer;
  sourceMime: SafeImageMime;
  widthPx: number;
  heightPx: number;
  letterboxPadXPx: number;
  letterboxPadYPx: number;
  effectiveWidthPx: number;
  effectiveHeightPx: number;
}

export async function preprocessFloorplanImage(rawBuffer: Buffer): Promise<PreprocessedFloorplan> {
  const sourceMime = detectSafeImageMime(rawBuffer);

  // Auto-orient using EXIF then drop all EXIF/GPS metadata by never calling withMetadata().
  const orientedBuffer = await sharp(rawBuffer, {
    limitInputPixels: MAX_INPUT_PIXELS,
    failOn: "error",
  })
    .rotate()
    .flatten({ background: { r: 255, g: 255, b: 255 } })
    .png()
    .toBuffer();

  const meta = await sharp(orientedBuffer).metadata();
  const srcW = meta.width ?? 0;
  const srcH = meta.height ?? 0;
  if (srcW < 64 || srcH < 64) {
    throw new UnsupportedImageError("Floorplan image dimensions must be at least 64x64 pixels.");
  }

  const scale = TARGET_CANVAS_PX / Math.max(srcW, srcH);
  const effectiveW = Math.max(1, Math.min(TARGET_CANVAS_PX, Math.round(srcW * scale)));
  const effectiveH = Math.max(1, Math.min(TARGET_CANVAS_PX, Math.round(srcH * scale)));
  const padX = Math.floor((TARGET_CANVAS_PX - effectiveW) / 2);
  const padY = Math.floor((TARGET_CANVAS_PX - effectiveH) / 2);
  const padRight = TARGET_CANVAS_PX - effectiveW - padX;
  const padBottom = TARGET_CANVAS_PX - effectiveH - padY;

  const pngBuffer = await sharp(orientedBuffer)
    .resize(effectiveW, effectiveH, { fit: "fill", kernel: sharp.kernel.lanczos3 })
    .sharpen({ sigma: 0.7 })
    .extend({
      top: padY,
      bottom: padBottom,
      left: padX,
      right: padRight,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    })
    .png({ compressionLevel: 8 })
    .toBuffer();

  return {
    pngBuffer,
    sourceMime,
    widthPx: TARGET_CANVAS_PX,
    heightPx: TARGET_CANVAS_PX,
    letterboxPadXPx: padX,
    letterboxPadYPx: padY,
    effectiveWidthPx: effectiveW,
    effectiveHeightPx: effectiveH,
  };
}
