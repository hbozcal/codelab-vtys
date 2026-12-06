import { Redis as UpstashRedis } from "@upstash/redis";
import { getConfig } from "@/lib/config";

export interface RateLimitResult {
  ok: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSec: number;
}

type Bucket = { count: number; resetAt: number };

type RateLimitBackend = "memory" | "upstash" | "ioredis";

const buckets = new Map<string, Bucket>();

let backendMode: RateLimitBackend | undefined;
let upstashClient: UpstashRedis | null | undefined;
let ioredisClient: import("ioredis").default | null | undefined;

function prefixKey(key: string) {
  return `ratelimit:${key}`;
}

function resolveBackend(): RateLimitBackend {
  if (backendMode !== undefined) return backendMode;
  if (
    process.env.UPSTASH_REDIS_REST_URL &&
    process.env.UPSTASH_REDIS_REST_TOKEN
  ) {
    backendMode = "upstash";
  } else if (process.env.REDIS_URL) {
    backendMode = "ioredis";
  } else {
    backendMode = "memory";
  }
  return backendMode;
}

function getUpstashClient(): UpstashRedis {
  if (!upstashClient) {
    upstashClient = new UpstashRedis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
  }
  return upstashClient;
}

async function getIoredisClient(): Promise<import("ioredis").default> {
  if (!ioredisClient) {
    const { default: IORedis } = await import("ioredis");
    ioredisClient = new IORedis(process.env.REDIS_URL!, {
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
    });
  }
  return ioredisClient;
}

function checkRateLimitMemory(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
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

  return {
    ok,
    limit,
    remaining: ok ? remaining : 0,
    resetAt: bucket.resetAt,
    retryAfterSec,
  };
}

async function fixedWindowRedisCount(
  windowMs: number,
  incr: () => Promise<number>,
  pexpire: (ms: number) => Promise<unknown>,
  pttl: () => Promise<number>
): Promise<{ count: number; resetAt: number }> {
  const now = Date.now();
  const count = await incr();
  if (count === 1) {
    await pexpire(windowMs);
  }
  let ttlMs = await pttl();
  if (ttlMs < 0) {
    await pexpire(windowMs);
    ttlMs = windowMs;
  }
  return { count, resetAt: now + ttlMs };
}

function toRateLimitResult(
  limit: number,
  count: number,
  resetAt: number
): RateLimitResult {
  const now = Date.now();
  const ok = count <= limit;
  const remaining = Math.max(0, limit - count);
  const retryAfterSec = Math.max(1, Math.ceil((resetAt - now) / 1000));
  return {
    ok,
    limit,
    remaining: ok ? remaining : 0,
    resetAt,
    retryAfterSec,
  };
}

async function checkRateLimitUpstash(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const redis = getUpstashClient();
  const redisKey = prefixKey(key);
  const { count, resetAt } = await fixedWindowRedisCount(
    windowMs,
    () => redis.incr(redisKey),
    (ms) => redis.pexpire(redisKey, ms),
    () => redis.pttl(redisKey)
  );
  return toRateLimitResult(limit, count, resetAt);
}

async function checkRateLimitIoredis(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const redis = await getIoredisClient();
  const redisKey = prefixKey(key);
  const { count, resetAt } = await fixedWindowRedisCount(
    windowMs,
    () => redis.incr(redisKey),
    (ms) => redis.pexpire(redisKey, ms),
    () => redis.pttl(redisKey)
  );
  return toRateLimitResult(limit, count, resetAt);
}

export function resetRateLimitStore() {
  buckets.clear();
  backendMode = undefined;
  upstashClient = undefined;
  ioredisClient = undefined;
}

export async function checkRateLimitWithWindow(
  key: string,
  limit: number,
  windowMs: number
): Promise<RateLimitResult> {
  const backend = resolveBackend();

  if (backend === "upstash") {
    return checkRateLimitUpstash(key, limit, windowMs);
  }
  if (backend === "ioredis") {
    return checkRateLimitIoredis(key, limit, windowMs);
  }
  return checkRateLimitMemory(key, limit, windowMs);
}

export async function checkRateLimit(
  key: string,
  maxOverride?: number
): Promise<RateLimitResult> {
  const cfg = getConfig();
  const windowMs = cfg.RATE_LIMIT_WINDOW_MS;
  const limit = maxOverride ?? cfg.RATE_LIMIT_MAX;
  return checkRateLimitWithWindow(key, limit, windowMs);
}

export function rateLimitHeaders(result: RateLimitResult): HeadersInit {
  return {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.floor(result.resetAt / 1000)),
    ...(result.ok ? {} : { "Retry-After": String(result.retryAfterSec) }),
  };
}