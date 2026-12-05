import { Point2D } from "./api-client";

const DEG_TO_RAD = Math.PI / 180;

/**
 * Circular exponential smoothing for compass headings in [0, 360) so wrapping
 * across 359 -> 1 degrees never jumps backward.
 */
export function smoothHeadingDeg(prevDeg: number | null, nextDeg: number, alpha = 0.22): number {
  const norm = ((nextDeg % 360) + 360) % 360;
  if (prevDeg === null) return norm;
  const diff = ((((norm - prevDeg) % 360) + 540) % 360) - 180;
  return (((prevDeg + alpha * diff) % 360) + 360) % 360;
}

export function smoothScalar(prev: number | null, next: number, alpha = 0.24): number {
  if (prev === null) return next;
  return prev + alpha * (next - prev);
}

export interface FloorRaycastResult {
  valid: boolean;
  distanceM: number | null;
  depressionDeg: number;
  localPointM: Point2D | null;
  hint: string;
}

/**
 * Projects center camera crosshair onto the floor plane using handheld device pitch (beta)
 * and relative compass yaw, given camera height above floor in meters.
 *
 * Portrait mobile beta conventions:
 * - beta ~ 90 deg -> phone held upright looking straight at horizon (depression 0 deg)
 * - beta ~ 45 deg -> phone tilted downward 45 deg toward floor (depression 45 deg)
 * - beta ~ 0 deg  -> phone flat looking straight down (depression 90 deg)
 */
export function raycastFloorPoint(
  betaDeg: number | null,
  headingDeg: number | null,
  referenceHeadingDeg: number,
  cameraHeightM: number,
): FloorRaycastResult {
  if (betaDeg === null || headingDeg === null) {
    return {
      valid: false,
      distanceM: null,
      depressionDeg: 0,
      localPointM: null,
      hint: "Aktifkan sensor orientasi atau ketuk kalibrasi arah.",
    };
  }

  const depressionDeg = 90 - betaDeg;
  if (depressionDeg < 6) {
    return {
      valid: false,
      distanceM: null,
      depressionDeg,
      localPointM: null,
      hint: "Arahkan kamera sedikit menunduk ke sudut pertemuan lantai dan dinding.",
    };
  }
  if (depressionDeg > 82) {
    return {
      valid: false,
      distanceM: null,
      depressionDeg,
      localPointM: null,
      hint: "Ponsel terlalu datar menghadap kaki; angkat sedikit ke sudut dinding.",
    };
  }

  const distM = Math.min(25, cameraHeightM / Math.tan(depressionDeg * DEG_TO_RAD));
  const relYawRad = (headingDeg - referenceHeadingDeg) * DEG_TO_RAD;
  const xM = Number((distM * Math.sin(relYawRad)).toFixed(3));
  const yM = Number((distM * Math.cos(relYawRad)).toFixed(3));

  return {
    valid: true,
    distanceM: Number(distM.toFixed(2)),
    depressionDeg: Number(depressionDeg.toFixed(1)),
    localPointM: [xM, yM],
    hint: `Jarak ke lantai ${distM.toFixed(2)} m siap ditandai.`,
  };
}

export function previewOrthogonalSnap(points: Point2D[], toleranceDeg = 12): Point2D[] {
  if (points.length < 3) return points;
  const baseAng = Math.atan2(points[1][1] - points[0][1], points[1][0] - points[0][0]);
  const out: Point2D[] = [points[0]];
  const tol = toleranceDeg * DEG_TO_RAD;

  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const len = Math.hypot(curr[0] - prev[0], curr[1] - prev[1]);
    if (len < 0.05) continue;
    const raw = Math.atan2(curr[1] - prev[1], curr[0] - prev[0]);
    const rel = raw - baseAng;
    const quad = Math.round(rel / (Math.PI / 2)) * (Math.PI / 2);
    const diff = Math.abs(Math.atan2(Math.sin(rel - quad), Math.cos(rel - quad)));
    const ang = diff <= tol ? baseAng + quad : raw;
    const anchor = out[out.length - 1];
    out.push([
      Number((anchor[0] + Math.cos(ang) * len).toFixed(3)),
      Number((anchor[1] + Math.sin(ang) * len).toFixed(3)),
    ]);
  }
  return out;
}

export function computePolygonAreaM2(points: Point2D[]): number {
  if (points.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    sum += x1 * y2 - x2 * y1;
  }
  return Math.abs(sum) / 2;
}
