import { NextResponse } from "next/server";
import { z } from "zod";
import { runInSandbox, assertSafeSql } from "@/lib/db/sandbox";
import { getConfig } from "@/lib/config";
import { guardApiRequest, readJsonLimited } from "@/lib/security/request-guard";
import { captureException } from "@/lib/observability/sentry";
import { track } from "@/lib/analytics";
import { logAbuse } from "@/lib/security/abuse-log";
import { apiError } from "@/lib/api/errors";

const bodySchema = z.object({
  sql: z.string().min(1).max(20000),
  sessionId: z.string().uuid(),
  seedSql: z.string().max(20000).optional(),
});

export async function POST(req: Request) {
  const cfg = getConfig();
  try {
    const peeked = await readJsonLimited<unknown>(req);
    if (!peeked.ok) return peeked.response;

    const parsed = bodySchema.safeParse(peeked.data);
    if (!parsed.success) {
      logAbuse({
        kind: "invalid_payload",
        route: "/api/sql/run",
        detail: parsed.error.message,
      });
      return apiError("INVALID_PAYLOAD", "Geçersiz istek gövdesi.", 400);
    }

    const { sql, sessionId, seedSql } = parsed.data;

    const guard = await guardApiRequest(req, {
      route: "/api/sql/run",
      sessionId,
      maxRequests: cfg.RATE_LIMIT_SQL_MAX,
    });
    if (!guard.ok) return guard.response;

    if (seedSql?.trim()) {
      assertSafeSql(seedSql);
      try {
        await runInSandbox(sessionId, seedSql);
      } catch {
        // Seed may already exist in this sandbox session
      }
    }

    const results = await runInSandbox(sessionId, sql);
    track({
      name: "code_run",
      lang: "sql",
      engine: "postgres",
      success: true,
    });

    return NextResponse.json(
      {
        results,
        message: `${results.length} ifade çalıştırıldı`,
      },
      { headers: guard.headers }
    );
  } catch (e) {
    captureException(e, { tags: { route: "/api/sql/run" } });
    const message = e instanceof Error ? e.message : "SQL çalıştırma hatası";
    const status =
      message.includes("ECONNREFUSED") || message.includes("connect")
        ? 503
        : message.includes("timeout") || message.includes("canceling statement")
          ? 408
          : 400;

    track({
      name: "code_run",
      lang: "sql",
      engine: "postgres",
      success: false,
    });

    const code =
      status === 503 ? "DB_UNAVAILABLE" : status === 408 ? "SQL_TIMEOUT" : "SQL_ERROR";
    const clientMessage =
      status === 503
        ? "PostgreSQL bağlantısı yok. `docker compose up -d` çalıştırın veya Hızlı (SQLite) motorunu kullanın."
        : status === 408
          ? "Sorgu zaman aşımına uğradı (statement_timeout)."
          : message;

    return apiError(code, clientMessage, status);
  }
}
