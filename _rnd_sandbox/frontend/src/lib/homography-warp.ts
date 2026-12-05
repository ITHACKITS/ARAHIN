import { Point2D } from "./api-client";

/**
 * Solves an 8x8 linear system Ax = b via Gaussian elimination with partial pivoting.
 */
function solve8x8(A: number[][], b: number[]): number[] | null {
  const n = 8;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > maxVal) {
        maxVal = Math.abs(M[r][col]);
        pivotRow = r;
      }
    }
    if (maxVal < 1e-10) return null;
    if (pivotRow !== col) {
      const tmp = M[col];
      M[col] = M[pivotRow];
      M[pivotRow] = tmp;
    }

    const pivot = M[col][col];
    for (let c = col; c <= n; c++) M[col][c] /= pivot;

    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }
  return M.map((row) => row[n]);
}

/**
 * Computes inverse projective homography matrix H mapping destination rectangle
 * coordinates (dx, dy) back to source photo coordinates (sx, sy).
 * Corners order: top-left, top-right, bottom-right, bottom-left.
 */
function computeHomographyDstToSrc(
  srcCorners: [Point2D, Point2D, Point2D, Point2D],
  dstW: number,
  dstH: number,
): number[] | null {
  const dstCorners: [Point2D, Point2D, Point2D, Point2D] = [
    [0, 0],
    [dstW - 1, 0],
    [dstW - 1, dstH - 1],
    [0, dstH - 1],
  ];

  const A: number[][] = [];
  const b: number[] = [];

  for (let i = 0; i < 4; i++) {
    const [dx, dy] = dstCorners[i];
    const [sx, sy] = srcCorners[i];
    A.push([dx, dy, 1, 0, 0, 0, -sx * dx, -sx * dy]);
    b.push(sx);
    A.push([0, 0, 0, dx, dy, 1, -sy * dx, -sy * dy]);
    b.push(sy);
  }

  const h = solve8x8(A, b);
  if (!h) return null;
  return [...h, 1];
}

/**
 * Rectifies a skewed photographed floorplan board into an orthographic PNG Blob
 * directly on the client using bilinear interpolation.
 */
export async function warpFloorplanPerspective(
  image: HTMLImageElement,
  normalizedCorners: [Point2D, Point2D, Point2D, Point2D], // each in [0..1, 0..1]
  maxOutputSize = 1000,
): Promise<Blob> {
  const srcW = image.naturalWidth;
  const srcH = image.naturalHeight;

  const srcPts: [Point2D, Point2D, Point2D, Point2D] = [
    [normalizedCorners[0][0] * srcW, normalizedCorners[0][1] * srcH],
    [normalizedCorners[1][0] * srcW, normalizedCorners[1][1] * srcH],
    [normalizedCorners[2][0] * srcW, normalizedCorners[2][1] * srcH],
    [normalizedCorners[3][0] * srcW, normalizedCorners[3][1] * srcH],
  ];

  // Estimate natural aspect ratio of selected quadrilateral.
  const topW = Math.hypot(srcPts[1][0] - srcPts[0][0], srcPts[1][1] - srcPts[0][1]);
  const botW = Math.hypot(srcPts[2][0] - srcPts[3][0], srcPts[2][1] - srcPts[3][1]);
  const leftH = Math.hypot(srcPts[3][0] - srcPts[0][0], srcPts[3][1] - srcPts[0][1]);
  const rightH = Math.hypot(srcPts[2][0] - srcPts[1][0], srcPts[2][1] - srcPts[1][1]);
  const avgW = Math.max(100, (topW + botW) / 2);
  const avgH = Math.max(100, (leftH + rightH) / 2);

  const scale = maxOutputSize / Math.max(avgW, avgH);
  const dstW = Math.max(200, Math.round(avgW * scale));
  const dstH = Math.max(200, Math.round(avgH * scale));

  const H = computeHomographyDstToSrc(srcPts, dstW, dstH);
  if (!H) {
    throw new Error("Empat titik sudut kolinear atau terlalu rapat untuk diluruskan.");
  }

  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = srcW;
  srcCanvas.height = srcH;
  const srcCtx = srcCanvas.getContext("2d")!;
  srcCtx.drawImage(image, 0, 0);
  const srcData = srcCtx.getImageData(0, 0, srcW, srcH).data;

  const dstCanvas = document.createElement("canvas");
  dstCanvas.width = dstW;
  dstCanvas.height = dstH;
  const dstCtx = dstCanvas.getContext("2d")!;
  const dstImg = dstCtx.createImageData(dstW, dstH);
  const dstData = dstImg.data;

  const [h0, h1, h2, h3, h4, h5, h6, h7] = H;

  for (let y = 0; y < dstH; y++) {
    for (let x = 0; x < dstW; x++) {
      const w = h6 * x + h7 * y + 1;
      const sx = (h0 * x + h1 * y + h2) / w;
      const sy = (h3 * x + h4 * y + h5) / w;

      const outIdx = (y * dstW + x) * 4;
      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      if (x0 < 0 || y0 < 0 || x0 >= srcW - 1 || y0 >= srcH - 1) {
        dstData[outIdx] = 255;
        dstData[outIdx + 1] = 255;
        dstData[outIdx + 2] = 255;
        dstData[outIdx + 3] = 255;
        continue;
      }

      const fx = sx - x0;
      const fy = sy - y0;
      const i00 = (y0 * srcW + x0) * 4;
      const i10 = i00 + 4;
      const i01 = ((y0 + 1) * srcW + x0) * 4;
      const i11 = i01 + 4;

      const w00 = (1 - fx) * (1 - fy);
      const w10 = fx * (1 - fy);
      const w01 = (1 - fx) * fy;
      const w11 = fx * fy;

      dstData[outIdx] = srcData[i00] * w00 + srcData[i10] * w10 + srcData[i01] * w01 + srcData[i11] * w11;
      dstData[outIdx + 1] = srcData[i00 + 1] * w00 + srcData[i10 + 1] * w10 + srcData[i01 + 1] * w01 + srcData[i11 + 1] * w11;
      dstData[outIdx + 2] = srcData[i00 + 2] * w00 + srcData[i10 + 2] * w10 + srcData[i01 + 2] * w01 + srcData[i11 + 2] * w11;
      dstData[outIdx + 3] = 255;
    }
  }

  dstCtx.putImageData(dstImg, 0, 0);
  return new Promise((resolve, reject) => {
    dstCanvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Gagal mengekspor gambar hasil pelurusan perspektif."));
    }, "image/png");
  });
}
