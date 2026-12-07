import { afterEach, describe, expect, it } from "vitest";
import {
  createMobileSessionToken,
  verifyMobileSessionToken,
} from "@/lib/auth/mobile-session";

describe("mobile-session", () => {
  const prev = process.env.AUTH_SECRET;

  afterEach(() => {
    if (prev === undefined) delete process.env.AUTH_SECRET;
    else process.env.AUTH_SECRET = prev;
  });

  it("round-trips a signed token", () => {
    process.env.AUTH_SECRET = "test-secret-for-mobile-session";
    const token = createMobileSessionToken({
      id: "demo@codelab.local",
      email: "demo@codelab.local",
      name: "Demo",
    });
    expect(token).toBeTruthy();
    const payload = verifyMobileSessionToken(token!);
    expect(payload?.sub).toBe("demo@codelab.local");
    expect(payload?.email).toBe("demo@codelab.local");
  });

  it("rejects tampered tokens", () => {
    process.env.AUTH_SECRET = "test-secret-for-mobile-session";
    const token = createMobileSessionToken({
      id: "a@b.c",
      email: "a@b.c",
      name: "A",
    })!;
    const tampered = `${token}x`;
    expect(verifyMobileSessionToken(tampered)).toBeNull();
  });
});