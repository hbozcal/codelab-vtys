import { NextResponse } from "next/server";
import { z } from "zod";
import { generateDatabase } from "@/lib/db-generator";
import { getConfig } from "@/lib/config";
import { guardApiRequest, readJsonLimited } from "@/lib/security/request-guard";
import { captureException } from "@/lib/observability/sentry";
import { track } from "@/lib/analytics";
import { logAbuse } from "@/lib/security/abuse-log";

const bodySchema = z.object({
  tableName: z.string().min(1).max(64),
  numericCount: z.number().int().min(0).max(30),
  textCount: z.number().int().min(0).max(30),
  rowCount: z.number().int().min(1).max(100).optional(),
});

export async function POST(req: Request) {
  const cfg = getConfig();
  try {
    const guard = await guardApiRequest(req, {
      route: "/api/db/generate",
      maxRequests: cfg.RATE_LIMIT_MAX,
    });
    if (!guard.ok) return guard.response;

    const peeked = await readJsonLimited<unknown>(req);
    if (!peeked.ok) return peeked.response;

    const parsed = bodySchema.safeParse(peeked.data);
    if (!parsed.success) {
      logAbuse({
        kind: "invalid_payload",
        route: "/api/db/generate",
        detail: parsed.error.message,
      });
      return NextResponse.json({ error: "Geçersiz istek gövdesi." }, { status: 400 });
    }

    const result = generateDatabase(parsed.data);
    track({
      name: "db_lab_generate",
      tableName: result.tableName,
      numericCount: parsed.data.numericCount,
      textCount: parsed.data.textCount,
    });

    return NextResponse.json(result, { headers: guard.headers });
  } catch (e) {
    captureException(e, { tags: { route: "/api/db/generate" } });
    const message = e instanceof Error ? e.message : "Üretim hatası";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
