import { NextResponse } from "next/server";
import { getConfig } from "@/lib/config";
import { checkRateLimit, rateLimitHeaders } from "./rate-limit";
import { logAbuse } from "./abuse-log";
import { track } from "@/lib/analytics";

export function getClientIp(req: Request): string {
  const xf = req.headers.get("x-forwarded-for");
  if (xf) return xf.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}

export async function guardApiRequest(
  req: Request,
  opts: {
    route: string;
    sessionId?: string;
    maxRequests?: number;
  }
): Promise<
  | { ok: true; ip: string; headers: HeadersInit }
  | { ok: false; response: NextResponse }
> {
  const cfg = getConfig();
  const ip = getClientIp(req);
  const contentLength = Number(req.headers.get("content-length") || "0");

  if (contentLength > cfg.MAX_BODY_BYTES) {
    logAbuse({
      kind: "body_too_large",
      route: opts.route,
      ip,
      sessionId: opts.sessionId,
      detail: `content-length=${contentLength}`,
    });
    return {
      ok: false,
      response: NextResponse.json(
        { error: "İstek gövdesi çok büyük." },
        { status: 413 }
      ),
    };
  }

  const key = `${opts.route}:${ip}:${opts.sessionId ?? "anon"}`;
  const rl = await checkRateLimit(key, opts.maxRequests);

  if (!rl.ok) {
    logAbuse({
      kind: "rate_limit",
      route: opts.route,
      ip,
      sessionId: opts.sessionId,
      detail: `limit=${rl.limit}`,
    });
    track({ name: "rate_limited", route: opts.route, key });
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: "Çok fazla istek. Lütfen kısa süre sonra tekrar deneyin.",
          retryAfterSec: rl.retryAfterSec,
        },
        { status: 429, headers: rateLimitHeaders(rl) }
      ),
    };
  }

  return { ok: true, ip, headers: rateLimitHeaders(rl) };
}

export async function readJsonLimited<T>(
  req: Request
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  const cfg = getConfig();
  const raw = await req.text();
  if (raw.length > cfg.MAX_BODY_BYTES) {
    logAbuse({
      kind: "body_too_large",
      route: new URL(req.url).pathname,
      ip: getClientIp(req),
      detail: `body=${raw.length}`,
    });
    return {
      ok: false,
      response: NextResponse.json(
        { error: "İstek gövdesi çok büyük." },
        { status: 413 }
      ),
    };
  }
  try {
    return { ok: true, data: JSON.parse(raw) as T };
  } catch {
    logAbuse({
      kind: "invalid_payload",
      route: new URL(req.url).pathname,
      ip: getClientIp(req),
    });
    return {
      ok: false,
      response: NextResponse.json({ error: "Geçersiz JSON." }, { status: 400 }),
    };
  }
}
