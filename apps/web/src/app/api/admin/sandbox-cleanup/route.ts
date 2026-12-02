import { NextResponse } from "next/server";
import { cleanupExpiredSandboxes } from "@/lib/db/sandbox";
import { captureException } from "@/lib/observability/sentry";

/**
 * TTL temizlik ucu.
 * Varsayım: cron/GitHub Actions bu endpoint'i CRON_SECRET ile çağırır.
 */
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
    }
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
