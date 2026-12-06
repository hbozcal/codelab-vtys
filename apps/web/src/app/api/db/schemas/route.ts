import { NextResponse } from "next/server";
import { z } from "zod";
import { getConfig } from "@/lib/config";
import { guardApiRequest, readJsonLimited } from "@/lib/security/request-guard";
import { captureException } from "@/lib/observability/sentry";
import { logAbuse } from "@/lib/security/abuse-log";
import { saveSchema } from "@/lib/sql/schema-store";
import { graphFromSql } from "@/lib/sql/schema-graph";

const bodySchema = z.object({
  title: z.string().min(1).max(120),
  script: z.string().min(1).max(100_000),
  preview: z.array(z.record(z.string(), z.unknown())).optional(),
});

export async function POST(req: Request) {
  const cfg = getConfig();
  try {
    const guard = await guardApiRequest(req, {
      route: "/api/db/schemas",
      maxRequests: cfg.RATE_LIMIT_MAX,
    });
    if (!guard.ok) return guard.response;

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

    return NextResponse.json(
      { id: stored.id, createdAt: stored.createdAt },
      { headers: guard.headers }
    );
  } catch (e) {
    captureException(e, { tags: { route: "/api/db/schemas" } });
    return NextResponse.json({ error: "Şema kaydı başarısız." }, { status: 500 });
  }
}
