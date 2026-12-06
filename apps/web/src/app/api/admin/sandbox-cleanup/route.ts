import { NextResponse } from "next/server";
import { cleanupExpiredSandboxes } from "@/lib/db/sandbox";
import { captureException } from "@/lib/observability/sentry";
import { getConfig } from "@/lib/config";
import { assertCronAuthorized } from "@/lib/security/cron-auth";

/**
 * TTL temizlik ucu.
 * CRON_SECRET zorunlu (prod) veya ALLOW_INSECURE_CRON=true (yalnızca local/test).
 */
export async function POST(req: Request) {
  const cfg = getConfig();
  const auth = assertCronAuthorized({
    authorizationHeader: req.headers.get("authorization"),
    cronSecret: process.env.CRON_SECRET,
    nodeEnv: cfg.NODE_ENV,
    allowInsecureCron: process.env.ALLOW_INSECURE_CRON === "true",
  });
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const result = await cleanupExpiredSandboxes();
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    captureException(e, { tags: { route: "/api/admin/sandbox-cleanup" } });
    return NextResponse.json(
      {
        error:
          e instanceof Error
            ? e.message
            : "Temizlik başarısız (Postgres kapalı olabilir)",
      },
      { status: 503 }
    );
  }
}
