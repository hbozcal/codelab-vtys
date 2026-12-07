import { NextResponse } from "next/server";
import { getConfig } from "@/lib/config";
import { guardApiRequest, readJsonLimited } from "@/lib/security/request-guard";
import { captureException } from "@/lib/observability/sentry";
import { logAbuse } from "@/lib/security/abuse-log";
import { saveSnippet } from "@/lib/playground/snippet-store";
import { parseSnippetPayload } from "@/lib/playground/parse";
import { apiError } from "@/lib/api/errors";
import { resolveSessionFromCookies, applySessionCookie } from "@/lib/session-api";
import { getSessionUserFromRequest } from "@/lib/auth";
import { checkPersistenceSaveQuota } from "@/lib/persistence/policy";
import { rateLimitHeaders } from "@/lib/security/rate-limit";

export async function POST(req: Request) {
  const cfg = getConfig();
  try {
    const session = await resolveSessionFromCookies();
    const authUser = await getSessionUserFromRequest(req);
    const guard = await guardApiRequest(req, {
      route: "/api/snippets",
      sessionId: session.sessionId,
      maxRequests: cfg.RATE_LIMIT_MAX,
    });
    if (!guard.ok) return guard.response;

    const quotaActor = authUser?.userId ?? `${guard.ip}:${session.sessionId}`;
    const quota = await checkPersistenceSaveQuota("snippet", quotaActor);
    if (!quota.ok) {
      return apiError(
        "SAVE_QUOTA_EXCEEDED",
        "Günlük snippet kayıt limitine ulaşıldı.",
        429,
        { retryAfterSec: quota.retryAfterSec },
        { headers: rateLimitHeaders(quota) }
      );
    }

    const peeked = await readJsonLimited<unknown>(req);
    if (!peeked.ok) return peeked.response;

    const parsed = parseSnippetPayload(peeked.data);
    if (!parsed.ok) {
      logAbuse({
        kind: "invalid_payload",
        route: "/api/snippets",
        detail: parsed.error,
      });
      return apiError("INVALID_PAYLOAD", parsed.error, 400);
    }

    const stored = await saveSnippet(parsed.data);
    const res = NextResponse.json(
      {
        id: stored.id,
        url: `/tryit/${stored.id}`,
        createdAt: stored.createdAt,
      },
      { headers: { ...guard.headers, ...rateLimitHeaders(quota) } }
    );
    return applySessionCookie(res, session);
  } catch (e) {
    captureException(e, { tags: { route: "/api/snippets" } });
    return apiError("SNIPPET_SAVE_FAILED", "Kayıt başarısız.", 500);
  }
}