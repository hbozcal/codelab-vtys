import { describe, expect, it } from "vitest";
import { assertCronAuthorized } from "./cron-auth";

describe("assertCronAuthorized", () => {
  it("secret yok + prod → 503", () => {
    const r = assertCronAuthorized({
      authorizationHeader: null,
      cronSecret: undefined,
      nodeEnv: "production",
      allowInsecureCron: true,
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.status).toBe(503);
  });

  it("secret yok + allow insecure + development → ok", () => {
    const r = assertCronAuthorized({
      authorizationHeader: null,
      cronSecret: "",
      nodeEnv: "development",
      allowInsecureCron: true,
    });
    expect(r.ok).toBe(true);
  });

  it("yanlış bearer → 401", () => {
    const r = assertCronAuthorized({
      authorizationHeader: "Bearer wrong",
      cronSecret: "secret",
      nodeEnv: "production",
      allowInsecureCron: false,
    });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.status).toBe(401);
  });

  it("doğru bearer → ok", () => {
    const r = assertCronAuthorized({
      authorizationHeader: "Bearer secret",
      cronSecret: "secret",
      nodeEnv: "production",
      allowInsecureCron: false,
    });
    expect(r.ok).toBe(true);
  });
});
