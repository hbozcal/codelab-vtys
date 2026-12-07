import { NextResponse } from "next/server";
import { z } from "zod";
import { getConfig } from "@/lib/config";
import { guardApiRequest, readJsonLimited } from "@/lib/security/request-guard";
import { captureException } from "@/lib/observability/sentry";
import { logAbuse } from "@/lib/security/abuse-log";
import { saveSchema } from "@/lib/sql/schema-store";
import { graphFromSql } from "@/lib/sql/schema-graph";
import { apiError } from "@/lib/api/errors";
import { resolveSessionFromCookies, applySessionCookie } from "@/lib/session-api";
import { getSessionUserFromRequest } from "@/lib/auth";
import { checkPersistenceSaveQuota } from "@/lib/persistence/policy";
import { rateLimitHeaders } from "@/lib/security/rate-limit";

const bodySchema = z.object({
  title: z.string().min(1).max(120),
  script: z.string().min(1).max(100_000),
  preview: z.array(z.record(z.string(), z.unknown())).optional(),
});

export async function POST(req: Request) {
  const cfg = getConfig();
  try {
    const session = await resolveSessionFromCookies();
    const authUser = await getSessionUserFromRequest(req);
    const guard = await guardApiRequest(req, {
      route: "/api/db/schemas",
      sessionId: session.sessionId,
      maxRequests: cfg.RATE_LIMIT_MAX,
    });
    if (!guard.ok) return guard.response;

    const quotaActor = authUser?.userId ?? `${guard.ip}:${session.sessionId}`;
    const quota = await checkPersistenceSaveQuota("schema", quotaActor);
    if (!quota.ok) {
      return apiError(
        "SAVE_QUOTA_EXCEEDED",
        "Günlük şema kayıt limitine ulaşıldı.",
        429,
        { retryAfterSec: quota.retryAfterSec },
        { headers: rateLimitHeaders(quota) }
      );
    }

    const peeked = await readJsonLimited<unknown>(req);
    if (!peeked.ok) return peeked.response;

    const parsed = bodySchema.safeParse(peeked.data);
    if (!parsed.success) {
      logAbuse({
        kind: "invalid_payload",
        route: "/api/db/schemas",
        detail: parsed.error.message,
      });
      return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
    }

    const graph = graphFromSql(parsed.data.script);
    const stored = await saveSchema({
      title: parsed.data.title,
      script: parsed.data.script,
      tables: graph.tables,
      preview: parsed.data.preview as Record<string, unknown>[] | undefined,
    });

    const res = NextResponse.json(
      { id: stored.id, createdAt: stored.createdAt },
      { headers: { ...guard.headers, ...rateLimitHeaders(quota) } }
    );
    return applySessionCookie(res, session);
  } catch (e) {
    captureException(e, { tags: { route: "/api/db/schemas" } });
    return NextResponse.json({ error: "Şema kaydı başarısız." }, { status: 500 });
  }
}
