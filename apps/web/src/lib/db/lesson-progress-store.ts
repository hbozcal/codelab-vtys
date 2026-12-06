import { and, desc, eq } from "drizzle-orm";
import { db } from "./client";
import { lessonProgress } from "./schema-lesson-progress";

export type ProgressRow = {
  track: string;
  slug: string;
  completedAt: Date | null;
  updatedAt: Date;
};

export async function listLessonProgress(sessionId: string): Promise<ProgressRow[]> {
  const rows = await db
    .select({
      track: lessonProgress.track,
      slug: lessonProgress.slug,
      completedAt: lessonProgress.completedAt,
      updatedAt: lessonProgress.updatedAt,
    })
    .from(lessonProgress)
    .where(eq(lessonProgress.sessionId, sessionId))
    .orderBy(desc(lessonProgress.updatedAt));

  return rows;
}

export async function upsertLessonProgress(
  sessionId: string,
  track: string,
  slug: string,
  completed: boolean
): Promise<ProgressRow> {
  const now = new Date();
  const completedAt = completed ? now : null;

  const [row] = await db
    .insert(lessonProgress)
    .values({
      sessionId,
      track,
      slug,
      completedAt,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [lessonProgress.sessionId, lessonProgress.track, lessonProgress.slug],
      set: {
        completedAt,
        updatedAt: now,
      },
    })
    .returning({
      track: lessonProgress.track,
      slug: lessonProgress.slug,
      completedAt: lessonProgress.completedAt,
      updatedAt: lessonProgress.updatedAt,
    });

  return row;
}

export async function getLessonProgress(
  sessionId: string,
  track: string,
  slug: string
): Promise<ProgressRow | null> {
  const [row] = await db
    .select({
      track: lessonProgress.track,
      slug: lessonProgress.slug,
      completedAt: lessonProgress.completedAt,
      updatedAt: lessonProgress.updatedAt,
    })
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.sessionId, sessionId),
        eq(lessonProgress.track, track),
        eq(lessonProgress.slug, slug)
      )
    )
    .limit(1);

  return row ?? null;
}