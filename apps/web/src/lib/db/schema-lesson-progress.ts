/**
 * lesson_progress — oturum çerezi (codelab_session) ile ders tamamlama kaydı.
 * schema.ts içine re-export edilir; paralel şema işi için bu dosyada tutulur.
 */
import { pgTable, text, timestamp, uuid, uniqueIndex } from "drizzle-orm/pg-core";

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sessionId: text("session_id").notNull(),
    anonymousKey: text("anonymous_key"),
    track: text("track").notNull(),
    slug: text("slug").notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => ({
    sessionTrackSlug: uniqueIndex("lesson_progress_session_track_slug").on(
      t.sessionId,
      t.track,
      t.slug
    ),
  })
);