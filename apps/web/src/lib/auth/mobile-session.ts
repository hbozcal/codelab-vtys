import { createHmac, timingSafeEqual } from "node:crypto";

function isAuthConfigured(): boolean {
  return Boolean(process.env.AUTH_SECRET?.trim());
}

const TOKEN_TTL_SEC = 60 * 60 * 24 * 30;

export type MobileSessionPayload = {
  sub: string;
  email: string;
  name: string;
  iat: number;
  exp: number;
};

function secret(): string | null {
  const s = process.env.AUTH_SECRET?.trim();
  return s || null;
}

function signPayload(payloadB64: string): string {
  const s = secret();
  if (!s) throw new Error("AUTH_SECRET missing");
  return createHmac("sha256", s).update(payloadB64).digest("base64url");
}

function encodePayload(payload: MobileSessionPayload): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

function decodePayload(payloadB64: string): MobileSessionPayload | null {
  try {
    const raw = Buffer.from(payloadB64, "base64url").toString("utf8");
    const parsed = JSON.parse(raw) as MobileSessionPayload;
    if (
      typeof parsed.sub !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.name !== "string" ||
      typeof parsed.iat !== "number" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function createMobileSessionToken(user: {
  id: string;
  email: string;
  name: string;
}): string | null {
  if (!isAuthConfigured() || !secret()) return null;
  const now = Math.floor(Date.now() / 1000);
  const payload: MobileSessionPayload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    iat: now,
    exp: now + TOKEN_TTL_SEC,
  };
  const payloadB64 = encodePayload(payload);
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifyMobileSessionToken(
  token: string
): MobileSessionPayload | null {
  if (!isAuthConfigured() || !secret()) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return null;

  const expected = signPayload(payloadB64);
  try {
    const a = Buffer.from(sig, "base64url");
    const b = Buffer.from(expected, "base64url");
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }

  const payload = decodePayload(payloadB64);
  if (!payload) return null;
  const now = Math.floor(Date.now() / 1000);
  if (payload.exp < now) return null;
  return payload;
}

export function extractMobileSessionToken(req: Request): string | null {
  const auth = req.headers.get("authorization");
  if (auth) {
    const m = /^Bearer\s+(.+)$/i.exec(auth.trim());
    if (m?.[1]) return m[1].trim();
  }
  const header = req.headers.get("x-codelab-session");
  if (header?.trim()) return header.trim();
  return null;
}