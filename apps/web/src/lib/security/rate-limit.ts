import { getConfig } from "@/lib/config";

export interface RateLimitResult {
  ok: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSec: number;
}

type Bucket = { count: number; resetAt: number };

/**
 * Varsayım: tek instance in-memory store.
 * Çok instance / serverless için Redis adapter sonradan eklenebilir.
 */
const buckets = new Map<string, Bucket>();

export function resetRateLimitStore() {
  buckets.clear();
}

export function checkRateLimit(
  key: string,
  maxOverride?: number
): RateLimitResult {
  const cfg = getConfig();
  const windowMs = cfg.RATE_LIMIT_WINDOW_MS;
  const limit = maxOverride ?? cfg.RATE_LIMIT_MAX;
  const now = Date.now();
  let bucket = buckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }

  bucket.count += 1;
  const remaining = Math.max(0, limit - bucket.count);
  const ok = bucket.count <= limit;
  const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));

  return { ok, limit, remaining: ok ? remaining : 0, resetAt: bucket.resetAt, retryAfterSec };
}

export function rateLimitHeaders(result: RateLimitResult): HeadersInit {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.floor(result.resetAt / 1000)),
    ...(result.ok ? {} : { "Retry-After": String(result.retryAfterSec) }),
  };
}
