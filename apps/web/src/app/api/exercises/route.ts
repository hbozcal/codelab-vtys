import { NextResponse } from "next/server";
import { toPublicExercise } from "@codelab/content-utils";
import { apiError } from "@/lib/api/errors";
import { loadAllExercises } from "@/lib/exercises/loader";
import { guardApiRequest } from "@/lib/security/request-guard";
import { captureException } from "@/lib/observability/sentry";

export async function GET(req: Request) {
  try {
    const guard = await guardApiRequest(req, {
      route: "/api/exercises",
      maxRequests: 120,
    });
    if (!guard.ok) return guard.response;

    const exercises = loadAllExercises().map(toPublicExercise);
    return NextResponse.json({ exercises }, { headers: guard.headers });
  } catch (e) {
    captureException(e, { tags: { route: "/api/exercises" } });
    return apiError("INTERNAL", "Beklenmeyen hata.", 500);
  }
}