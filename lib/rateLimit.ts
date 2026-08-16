/**
 * In-memory sliding-window rate limiter. Suitable for a single-instance
 * deployment (this shop); swap for a Redis/Upstash implementation if the app
 * is ever scaled horizontally.
 */
type Window = { timestamps: number[] };

const buckets = new Map<string, Window>();

export function rateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number }
): { ok: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const w = buckets.get(key) ?? { timestamps: [] };
  w.timestamps = w.timestamps.filter((t) => now - t < windowMs);
  if (w.timestamps.length >= limit) {
    const oldest = w.timestamps[0];
    buckets.set(key, w);
    return { ok: false, retryAfterSeconds: Math.ceil((windowMs - (now - oldest)) / 1000) };
  }
  w.timestamps.push(now);
  buckets.set(key, w);
  // Opportunistic cleanup so the map never grows unbounded.
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) {
      if (v.timestamps.every((t) => now - t >= windowMs)) buckets.delete(k);
    }
  }
  return { ok: true, retryAfterSeconds: 0 };
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd ? fwd.split(",")[0].trim() : "local";
}
