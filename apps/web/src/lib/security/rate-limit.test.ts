import { beforeEach, describe, expect, it } from "vitest";
import {
  checkRateLimit,
  resetRateLimitStore,
} from "./rate-limit";
import { resetConfigCache } from "@/lib/config";

describe("checkRateLimit", () => {
  beforeEach(() => {
    resetRateLimitStore();
    resetConfigCache();
    process.env.RATE_LIMIT_MAX = "3";
    process.env.RATE_LIMIT_WINDOW_MS = "60000";
  });

  it("limiti aşınca ok=false döner", () => {
    expect(checkRateLimit("t:a").ok).toBe(true);
    expect(checkRateLimit("t:a").ok).toBe(true);
    expect(checkRateLimit("t:a").ok).toBe(true);
    const blocked = checkRateLimit("t:a");
    expect(blocked.ok).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });

  it("farklı anahtarları izole eder", () => {
    checkRateLimit("t:1");
    checkRateLimit("t:1");
    checkRateLimit("t:1");
    expect(checkRateLimit("t:1").ok).toBe(false);
    expect(checkRateLimit("t:2").ok).toBe(true);
  });
});
