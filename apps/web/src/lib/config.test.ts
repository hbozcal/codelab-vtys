import { afterEach, describe, expect, it } from "vitest";
import { getConfig, resetConfigCache } from "./config";

describe("getConfig", () => {
  afterEach(() => {
    resetConfigCache();
  });

  it("varsayılanlarla parse eder", () => {
    resetConfigCache();
    const cfg = getConfig();
    expect(cfg.NEXT_PUBLIC_APP_NAME).toBeTruthy();
    expect(cfg.RATE_LIMIT_MAX).toBeGreaterThan(0);
    expect(cfg.SANDBOX_STATEMENT_TIMEOUT_MS).toBeGreaterThan(0);
  });
});
