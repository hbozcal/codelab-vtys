import { NextResponse } from "next/server";
import { z } from "zod";
import { generateDatabase } from "@/lib/db-generator";
import { getConfig } from "@/lib/config";
import { guardApiRequest, readJsonLimited } from "@/lib/security/request-guard";
import { captureException } from "@/lib/observability/sentry";
import { track } from "@/lib/analytics";
import { logAbuse } from "@/lib/security/abuse-log";
import { apiError } from "@/lib/api/errors";

const columnSchema = z.object({
  name: z.string().min(1).max(48),
  type: z.enum(["INTEGER", "TEXT", "REAL", "BOOLEAN", "DATE"]),
  pk: z.boolean().optional(),
  fk: z
    .object({
      table: z.string().min(1).max(48),
      column: z.string().min(1).max(48),
    })
    .optional(),
});

const tableSchema = z.object({
  name: z.string().min(1).max(64),
  columns: z.array(columnSchema).min(1).max(40),
  rowCount: z.number().int().min(1).max(100).optional(),
});

const bodySchema = z
  .object({
    tableName: z.string().min(1).max(64).optional(),
    numericCount: z.number().int().min(0).max(30).optional(),
    textCount: z.number().int().min(0).max(30).optional(),
    rowCount: z.number().int().min(1).max(100).optional(),
    tables: z.array(tableSchema).min(1).max(12).optional(),
    seed: z.number().int().optional(),
  })
  .refine(
    (b) =>
      (b.tables && b.tables.length > 0) ||
      (typeof b.tableName === "string" &&
        typeof b.numericCount === "number" &&
        typeof b.textCount === "number"),
    { message: "tables veya tableName+counts gerekli" }
  );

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
      return apiError("INVALID_PAYLOAD", "Geçersiz istek gövdesi.", 400);
    }

    const data = parsed.data;
    const result = generateDatabase({
      tableName: data.tableName ?? "sample_table",
      numericCount: data.numericCount ?? 0,
      textCount: data.textCount ?? 0,
      rowCount: data.rowCount,
      tables: data.tables,
      seed: data.seed,
    });

    track({
      name: "db_lab_generate",
      tableName: result.tableName,
      numericCount: data.numericCount ?? 0,
      textCount: data.textCount ?? 0,
    });

    return NextResponse.json(result, { headers: guard.headers });
  } catch (e) {
    captureException(e, { tags: { route: "/api/db/generate" } });
    const message = e instanceof Error ? e.message : "Üretim hatası";
    return apiError("GENERATE_FAILED", message, 400);
  }
}
