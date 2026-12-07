import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError } from "@/lib/api/errors";
import { getExercise } from "@/lib/exercises/loader";
import { gradeExerciseSubmission } from "@/lib/exercises/grade-submission";
import { assertSafeSql, runInSandbox } from "@/lib/db/sandbox";
import { guardApiRequest, readJsonLimited } from "@/lib/security/request-guard";
import { logAbuse } from "@/lib/security/abuse-log";
import { captureException } from "@/lib/observability/sentry";
import { resolveSessionFromCookies } from "@/lib/session-api";

const bodySchema = z.object({
  selectedIndex: z.number().int().min(0).optional(),
  answer: z.string().max(2000).optional(),
  sql: z.string().max(20000).optional(),
  resultRows: z
    .array(z.record(z.string(), z.union([z.string(), z.number(), z.null()])))
    .max(500)
    .optional(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  try {
    const session = await resolveSessionFromCookies();
    const guard = await guardApiRequest(req, {
      route: "/api/exercises/[id]/grade",
      sessionId: session.sessionId,
      maxRequests: 180,
    });
    if (!guard.ok) return guard.response;

    const peeked = await readJsonLimited<unknown>(req);
    if (!peeked.ok) return peeked.response;

    const parsed = bodySchema.safeParse(peeked.data);
    if (!parsed.success) {
      logAbuse({
        kind: "invalid_payload",
        route: "/api/exercises/[id]/grade",
        ip: guard.ip,
        detail: parsed.error.message,
      });
      return apiError("INVALID_PAYLOAD", "Geçersiz istek gövdesi.", 400);
    }

    const { id } = await ctx.params;
    const exercise = getExercise(id);
    if (!exercise) {
      return apiError("EXERCISE_NOT_FOUND", "Alıştırma bulunamadı.", 404);
    }

    const input = parsed.data;
    let rowsFromServer: Record<string, unknown>[] | undefined;

    if (
      exercise.type === "sql-assert" &&
      exercise.expectedRows?.length &&
      !input.resultRows?.length &&
      input.sql?.trim()
    ) {
      assertSafeSql(exercise.setupSql);
      assertSafeSql(input.sql);
      try {
        await runInSandbox(session.sessionId, exercise.setupSql);
      } catch {
        // Seed may already exist in this sandbox session
      }
      const results = await runInSandbox(session.sessionId, input.sql);
      const last = results.at(-1);
      rowsFromServer = last?.rows ?? [];
    }

    const result = gradeExerciseSubmission(exercise, input, { rowsFromServer });
    return NextResponse.json(result, { headers: guard.headers });
  } catch (e) {
    captureException(e, { tags: { route: "/api/exercises/[id]/grade" } });
    const message = e instanceof Error ? e.message : "Değerlendirme hatası";
    const status =
      message.includes("ECONNREFUSED") || message.includes("connect")
        ? 503
        : 400;
    return apiError(
      status === 503 ? "DB_UNAVAILABLE" : "GRADE_FAILED",
      status === 503
        ? "PostgreSQL bağlantısı yok."
        : message,
      status
    );
  }
}