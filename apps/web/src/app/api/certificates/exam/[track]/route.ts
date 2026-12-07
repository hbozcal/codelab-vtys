import { NextResponse } from "next/server";
import { apiError } from "@/lib/api/errors";
import { featureFlags } from "@/lib/feature-flags";
import { loadTrackExam } from "@/lib/certificates/exam-loader";
import { toPublicExam } from "@/lib/certificates/public-exam";
import { guardApiRequest } from "@/lib/security/request-guard";
import { captureException } from "@/lib/observability/sentry";

type Ctx = { params: Promise<{ track: string }> };

export async function GET(req: Request, ctx: Ctx) {
  try {
    if (!featureFlags.certificates) {
      return apiError("NOT_FOUND", "Sertifikalar kapalı.", 404);
    }

    const guard = await guardApiRequest(req, {
      route: "/api/certificates/exam/[track]",
      maxRequests: 120,
    });
    if (!guard.ok) return guard.response;

    const { track } = await ctx.params;
    const exam = loadTrackExam(track);
    if (!exam) {
      return apiError("EXAM_NOT_FOUND", "Bu track için sınav bulunamadı.", 404);
    }

    return NextResponse.json(toPublicExam(exam), { headers: guard.headers });
  } catch (e) {
    captureException(e, { tags: { route: "/api/certificates/exam/[track]" } });
    return apiError("INTERNAL", "Beklenmeyen hata.", 500);
  }
}