import { NextResponse } from "next/server";
import { z } from "zod";
import { guardApiRequest, readJsonLimited } from "@/lib/security/request-guard";
import { logAbuse } from "@/lib/security/abuse-log";
import { apiError } from "@/lib/api/errors";
import { getLessonRecord } from "@/lib/lessons/data";
import { openAiTutorReply } from "@/lib/ai/tutor-openai";
import { stubTutorReply } from "@/lib/ai/tutor-stub";
import { resolveSessionFromCookies, applySessionCookie } from "@/lib/session-api";
import { captureException } from "@/lib/observability/sentry";

const TUTOR_MAX_MESSAGE = 2000;
const TUTOR_MAX_SNIPPET = 8000;
const TUTOR_RATE_MAX = 30;

const bodySchema = z.object({
  message: z.string().min(1).max(TUTOR_MAX_MESSAGE),
  track: z.string().max(64).optional(),
  slug: z.string().max(128).optional(),
  codeSnippet: z.string().max(TUTOR_MAX_SNIPPET).optional(),
});

export async function POST(req: Request) {
  try {
    const session = await resolveSessionFromCookies();
    const guard = await guardApiRequest(req, {
      route: "/api/ai/tutor",
      sessionId: session.sessionId,
      maxRequests: TUTOR_RATE_MAX,
    });
    if (!guard.ok) return guard.response;

    const peeked = await readJsonLimited<unknown>(req);
    if (!peeked.ok) return peeked.response;

    const parsed = bodySchema.safeParse(peeked.data);
    if (!parsed.success) {
      logAbuse({
        kind: "invalid_payload",
        route: "/api/ai/tutor",
        ip: guard.ip,
        detail: parsed.error.message,
      });
      return apiError("INVALID_PAYLOAD", "Geçersiz istek gövdesi.", 400);
    }

    const { message, track, slug, codeSnippet } = parsed.data;
    const lesson =
      track && slug ? getLessonRecord(track, slug) : undefined;
    const lessonTitle = lesson?.title;

    let reply: string;
    if (process.env.OPENAI_API_KEY?.trim()) {
      try {
        reply = await openAiTutorReply(message, { lessonTitle, codeSnippet });
      } catch (e) {
        captureException(e, { tags: { route: "/api/ai/tutor" } });
        reply = stubTutorReply(message, lessonTitle);
      }
    } else {
      reply = stubTutorReply(message, lessonTitle);
    }

    const res = NextResponse.json({ reply }, { headers: guard.headers });
    return applySessionCookie(res, session);
  } catch (e) {
    captureException(e, { tags: { route: "/api/ai/tutor" } });
    return apiError("TUTOR_FAILED", "Yanıt üretilemedi.", 500);
  }
}