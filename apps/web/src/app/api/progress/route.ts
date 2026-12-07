import { NextResponse } from "next/server";
import { z } from "zod";
import { getConfig } from "@/lib/config";
import {
  guardApiRequest,
  readJsonLimited,
} from "@/lib/security/request-guard";
import { captureException } from "@/lib/observability/sentry";
import { logAbuse } from "@/lib/security/abuse-log";
import {
  applySessionCookie,
  resolveSessionFromCookies,
} from "@/lib/session-api";
import { getSessionUserFromRequest } from "@/lib/auth";
import {
  listLessonProgress,
  upsertLessonProgress,
} from "@/lib/db/lesson-progress-store";
import { loadAllLessonRecords } from "@/lib/lessons/data";
import { suggestContinue } from "@/lib/progress/suggest-continue";

const postBodySchema = z.object({
  track: z.string().min(1).max(32),
  slug: z.string().min(1).max(64),
  completed: z.boolean().optional().default(true),
});

function serializeItems(
  rows: Awaited<ReturnType<typeof listLessonProgress>>
) {
  return rows.map((r) => ({
    track: r.track,
    slug: r.slug,
    completedAt: r.completedAt?.toISOString() ?? null,
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function GET(req: Request) {
  const cfg = getConfig();
  try {
    const session = await resolveSessionFromCookies();
    const authUser = await getSessionUserFromRequest(req);
    const progressKey = authUser?.userId ?? session.sessionId;
    const guard = await guardApiRequest(req, {
      route: "/api/progress",
      sessionId: progressKey,
      maxRequests: cfg.RATE_LIMIT_MAX,
    });
    if (!guard.ok) return guard.response;

    const rows = await listLessonProgress(progressKey);
    const lessons = loadAllLessonRecords().map((r) => ({
      track: r.track,
      slug: r.slug,
      title: r.title,
      order: r.order,
    }));
    const continueHref = suggestContinue(rows, lessons);

    const body = {
      items: serializeItems(rows),
      continue: continueHref,
    };

    const res = NextResponse.json(body, { headers: guard.headers });
    return applySessionCookie(res, session);
  } catch (e) {
    captureException(e, { tags: { route: "/api/progress" } });
    return NextResponse.json({ error: "İlerleme okunamadı." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const cfg = getConfig();
  try {
    const session = await resolveSessionFromCookies();
    const authUser = await getSessionUserFromRequest(req);
    const progressKey = authUser?.userId ?? session.sessionId;
    const guard = await guardApiRequest(req, {
      route: "/api/progress",
      sessionId: progressKey,
      maxRequests: cfg.RATE_LIMIT_MAX,
    });
    if (!guard.ok) return guard.response;

    const peeked = await readJsonLimited<unknown>(req);
    if (!peeked.ok) return peeked.response;

    const parsed = postBodySchema.safeParse(peeked.data);
    if (!parsed.success) {
      logAbuse({
        kind: "invalid_payload",
        route: "/api/progress",
        detail: parsed.error.message,
      });
      return NextResponse.json({ error: "Geçersiz istek gövdesi." }, { status: 400 });
    }

    const { track, slug, completed } = parsed.data;
    const row = await upsertLessonProgress(
      progressKey,
      track,
      slug,
      completed
    );

    const res = NextResponse.json(
      {
        track: row.track,
        slug: row.slug,
        completedAt: row.completedAt?.toISOString() ?? null,
        updatedAt: row.updatedAt.toISOString(),
      },
      { headers: guard.headers }
    );
    return applySessionCookie(res, session);
  } catch (e) {
    captureException(e, { tags: { route: "/api/progress" } });
    return NextResponse.json({ error: "İlerleme kaydedilemedi." }, { status: 500 });
  }
}