import { beforeEach, describe, expect, it, vi } from "vitest";

const upstashMocks = vi.hoisted(() => {
  const incr = vi.fn();
  const pexpire = vi.fn();
  const pttl = vi.fn();
  return { incr, pexpire, pttl };
});

vi.mock("@upstash/redis", () => ({
  Redis: vi.fn().mockImplementation(() => ({
    incr: upstashMocks.incr,
    pexpire: upstashMocks.pexpire,
    pttl: upstashMocks.pttl,
  })),
}));

import {
  checkRateLimit,
  resetRateLimitStore,
} from "./rate-limit";
import { resetConfigCache } from "@/lib/config";

describe("checkRateLimit (memory)", () => {
  beforeEach(() => {
    resetRateLimitStore();
    resetConfigCache();
    upstashMocks.incr.mockReset();
    upstashMocks.pexpire.mockReset();
    upstashMocks.pttl.mockReset();
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.REDIS_URL;
    process.env.RATE_LIMIT_MAX = "3";
    process.env.RATE_LIMIT_WINDOW_MS = "60000";
  });

  it("limiti aşınca ok=false döner", async () => {
    expect((await checkRateLimit("t:a")).ok).toBe(true);
    expect((await checkRateLimit("t:a")).ok).toBe(true);
    expect((await checkRateLimit("t:a")).ok).toBe(true);
    const blocked = await checkRateLimit("t:a");
    expect(blocked.ok).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });

  it("farklı anahtarları izole eder", async () => {
    await checkRateLimit("t:1");
    await checkRateLimit("t:1");
    await checkRateLimit("t:1");
    expect((await checkRateLimit("t:1")).ok).toBe(false);
    expect((await checkRateLimit("t:2")).ok).toBe(true);
  });
});

describe("checkRateLimit (upstash stub)", () => {
  beforeEach(() => {
    resetRateLimitStore();
    resetConfigCache();
    upstashMocks.incr.mockReset();
    upstashMocks.pexpire.mockReset();
    upstashMocks.pttl.mockReset();
    process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";
    delete process.env.REDIS_URL;
    process.env.RATE_LIMIT_MAX = "2";
    process.env.RATE_LIMIT_WINDOW_MS = "60000";
  });

  it("Upstash REST ile sayaç artar", async () => {
    upstashMocks.incr.mockResolvedValueOnce(1);
    upstashMocks.pttl.mockResolvedValueOnce(60_000);
    const first = await checkRateLimit("upstash:a");
    expect(first.ok).toBe(true);
    expect(first.remaining).toBe(1);
    expect(upstashMocks.pexpire).toHaveBeenCalledWith("ratelimit:upstash:a", 60_000);

    upstashMocks.incr.mockResolvedValueOnce(2);
    upstashMocks.pttl.mockResolvedValueOnce(59_000);
    expect((await checkRateLimit("upstash:a")).ok).toBe(true);

    upstashMocks.incr.mockResolvedValueOnce(3);
    upstashMocks.pttl.mockResolvedValueOnce(58_000);
    expect((await checkRateLimit("upstash:a")).ok).toBe(false);
  });
});