import { NextResponse } from "next/server";
import { z } from "zod";
import { guardApiRequest, readJsonLimited } from "@/lib/security/request-guard";
import { logAbuse } from "@/lib/security/abuse-log";
import { apiError } from "@/lib/api/errors";
import { loadTrackExam } from "@/lib/certificates/exam-loader";
import { createCertificate } from "@/lib/certificates/certificate-store";
import { scoreExam } from "@/lib/certificates/score-exam";
import { CERTIFICATE_PASS_PERCENT } from "@/lib/certificates/types";
import { captureException } from "@/lib/observability/sentry";
import { resolveSessionFromCookies, applySessionCookie } from "@/lib/session-api";

const bodySchema = z.object({
  track: z.string().min(1).max(64),
  displayName: z.string().min(1).max(120),
  answers: z.record(z.string(), z.string()),
});

export async function POST(req: Request) {
  try {
    const session = await resolveSessionFromCookies();
    const guard = await guardApiRequest(req, {
      route: "/api/certificates",
      sessionId: session.sessionId,
    });
    if (!guard.ok) return guard.response;

    const peeked = await readJsonLimited<unknown>(req);
    if (!peeked.ok) return peeked.response;

    const parsed = bodySchema.safeParse(peeked.data);
    if (!parsed.success) {
      logAbuse({
        kind: "invalid_payload",
        route: "/api/certificates",
        ip: guard.ip,
        detail: parsed.error.message,
      });
      return apiError("INVALID_PAYLOAD", "Geçersiz istek gövdesi.", 400);
    }

    const exam = loadTrackExam(parsed.data.track);
    if (!exam) {
      return apiError("EXAM_NOT_FOUND", "Bu track için sınav bulunamadı.", 404);
    }

    const score = scoreExam(exam, parsed.data.answers);
    const passAt = exam.passPercent ?? CERTIFICATE_PASS_PERCENT;
    if (score < passAt) {
      return apiError(
        "EXAM_NOT_PASSED",
        `Geçmek için en az %${passAt} gerekir.`,
        400,
        { score, passAt }
      );
    }

    const cert = await createCertificate({
      track: parsed.data.track,
      displayName: parsed.data.displayName.trim(),
      score,
    });

    const res = NextResponse.json({
      code: cert.code,
      verifyUrl: `/certificates/verify/${cert.code}`,
      score: cert.score,
    });
    return applySessionCookie(res, session);
  } catch (e) {
    captureException(e, { tags: { route: "/api/certificates" } });
    return apiError("CERTIFICATE_FAILED", "Sertifika oluşturulamadı.", 500);
  }
}