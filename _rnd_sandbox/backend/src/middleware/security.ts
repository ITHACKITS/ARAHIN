import crypto from "node:crypto";
import { Context, MiddlewareHandler } from "hono";

export function isOriginAllowed(origin: string | undefined, allowedRaw: string): boolean {
  if (!origin) return true;
  const patterns = allowedRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const pat of patterns) {
    if (pat === "*") return true;
    if (pat === origin) return true;
    if (pat.startsWith("https://*.")) {
      const suffix = pat.slice("https://*".length); // e.g. ".vercel.app"
      if (origin.startsWith("https://") && origin.endsWith(suffix)) {
        return true;
      }
    }
  }
  return false;
}

export function createCorsAndSecurityHeaders(allowedRaw: string): MiddlewareHandler {
  return async (c: Context, next) => {
    const origin = c.req.header("origin");
    if (origin && isOriginAllowed(origin, allowedRaw)) {
      c.header("Access-Control-Allow-Origin", origin);
      c.header("Vary", "Origin");
      c.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
      c.header("Access-Control-Allow-Headers", "Content-Type, x-admin-token");
      c.header("Access-Control-Max-Age", "86400");
    }
    c.header("X-Content-Type-Options", "nosniff");
    c.header("X-Frame-Options", "DENY");
    c.header("Referrer-Policy", "strict-origin-when-cross-origin");

    if (c.req.method === "OPTIONS") {
      return c.body(null, 204);
    }
    await next();
  };
}

export function createAdminAuthMiddleware(
  adminToken: string | undefined,
  requireStrictAuth: boolean,
): MiddlewareHandler {
  return async (c: Context, next) => {
    const provided = c.req.header("x-admin-token");
    if (requireStrictAuth && adminToken) {
      if (!provided) {
        return c.json({ error: "Missing x-admin-token header." }, 401);
      }
      const a = Buffer.from(provided);
      const b = Buffer.from(adminToken);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return c.json({ error: "Invalid admin token." }, 401);
      }
    } else if (provided && adminToken) {
      const a = Buffer.from(provided);
      const b = Buffer.from(adminToken);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return c.json({ error: "Invalid admin token." }, 401);
      }
    }
    await next();
  };
}

export class SlidingWindowRateLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly maxRequests: number,
    private readonly windowMs: number,
  ) {}

  allow(clientKey: string): boolean {
    const now = Date.now();
    const prev = this.hits.get(clientKey) ?? [];
    const active = prev.filter((ts) => now - ts < this.windowMs);
    if (active.length >= this.maxRequests) {
      this.hits.set(clientKey, active);
      return false;
    }
    active.push(now);
    this.hits.set(clientKey, active);
    return true;
  }
}
