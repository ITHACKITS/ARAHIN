import { Calibration, CalibrationInput, CalibrationSchema, Point2D } from "./schemas.js";

const DEG_TO_RAD = Math.PI / 180;

export function metersPerDegreeAtLat(latDeg: number): { mPerDegLat: number; mPerDegLng: number } {
  const phi = latDeg * DEG_TO_RAD;
  const mPerDegLat = 111132.92 - 559.82 * Math.cos(2 * phi) + 1.175 * Math.cos(4 * phi);
  const mPerDegLng = 111412.84 * Math.cos(phi) - 93.5 * Math.cos(3 * phi);
  return { mPerDegLat, mPerDegLng };
}

export function computeCalibration(input: CalibrationInput): Calibration {
  const dx = input.point_b_px[0] - input.point_a_px[0];
  const dy = input.point_b_px[1] - input.point_a_px[1];
  const pixelDistance = Math.hypot(dx, dy);
  if (pixelDistance < 20) {
    throw new Error("Calibration points must be at least 20 pixels apart.");
  }
  const metersPerPixel = input.real_distance_m / pixelDistance;
  return CalibrationSchema.parse({
    point_a_px: input.point_a_px,
    point_b_px: input.point_b_px,
    real_distance_m: input.real_distance_m,
    pixel_distance: pixelDistance,
    meters_per_pixel: metersPerPixel,
    anchor_px: input.anchor_px ?? [500, 500],
  });
}

export function pixelToLocalMeters(px: Point2D, calibration: Calibration): Point2D {
  const [u0, v0] = calibration.anchor_px;
  const s = calibration.meters_per_pixel;
  // Invert image Y axis so north/up is +Y in Cartesian meters.
  return [(px[0] - u0) * s, (v0 - px[1]) * s];
}

export function localMetersToPixel(localM: Point2D, calibration: Calibration): Point2D {
  const [u0, v0] = calibration.anchor_px;
  const s = calibration.meters_per_pixel;
  return [u0 + localM[0] / s, v0 - localM[1] / s];
}

export function localMetersToWgs84(
  localM: Point2D,
  originLng: number,
  originLat: number,
  northBearingDeg: number,
): Point2D {
  const theta = northBearingDeg * DEG_TO_RAD;
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const dEastM = localM[0] * cosT + localM[1] * sinT;
  const dNorthM = -localM[0] * sinT + localM[1] * cosT;
  const { mPerDegLat, mPerDegLng } = metersPerDegreeAtLat(originLat);
  return [originLng + dEastM / mPerDegLng, originLat + dNorthM / mPerDegLat];
}

export function wgs84ToLocalMeters(
  lngLat: Point2D,
  originLng: number,
  originLat: number,
  northBearingDeg: number,
): Point2D {
  const { mPerDegLat, mPerDegLng } = metersPerDegreeAtLat(originLat);
  const dEastM = (lngLat[0] - originLng) * mPerDegLng;
  const dNorthM = (lngLat[1] - originLat) * mPerDegLat;
  const theta = northBearingDeg * DEG_TO_RAD;
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  return [dEastM * cosT - dNorthM * sinT, dEastM * sinT + dNorthM * cosT];
}

export function signedPolygonArea(ring: Point2D[]): number {
  if (ring.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    const [x1, y1] = ring[i];
    const [x2, y2] = ring[i + 1];
    sum += x1 * y2 - x2 * y1;
  }
  return sum / 2;
}

export function closeAndOrientCcwRing(points: Point2D[]): Point2D[] {
  const cleaned: Point2D[] = [];
  for (const pt of points) {
    const prev = cleaned[cleaned.length - 1];
    if (!prev || Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) > 1e-6) {
      cleaned.push([pt[0], pt[1]]);
    }
  }
  if (cleaned.length < 3) return cleaned;
  const first = cleaned[0];
  const last = cleaned[cleaned.length - 1];
  if (Math.hypot(first[0] - last[0], first[1] - last[1]) > 1e-6) {
    cleaned.push([first[0], first[1]]);
  } else {
    cleaned[cleaned.length - 1] = [first[0], first[1]];
  }
  if (signedPolygonArea(cleaned) < 0) {
    cleaned.reverse();
  }
  return cleaned;
}
