import {
  pgTable,
  text,
  timestamp,
  uuid,
  jsonb,
  boolean,
} from "drizzle-orm/pg-core";
import type { SchemaTable } from "@/lib/sql/schema-graph";
import type { PlaygroundFile } from "@/lib/playground/types";

export const sandboxSessions = pgTable("sandbox_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  schemaName: text("schema_name").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

/** DB Lab paylaşım linkleri için kalıcı şema kayıtları. */
export { lessonProgress } from "./schema-lesson-progress";

export const generatedSchemas = pgTable("generated_schemas", {
  id: uuid("id").defaultRandom().primaryKey(),
  sessionId: uuid("session_id").references(() => sandboxSessions.id),
  title: text("title").notNull(),
  script: text("script").notNull(),
  tables: jsonb("tables").$type<SchemaTable[]>().notNull(),
  preview: jsonb("preview").$type<Record<string, unknown>[]>(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

/** Try-it paylaşım snippet'leri. */
export const snippets = pgTable("snippets", {
  id: text("id").primaryKey(),
  title: text("title"),
  html: text("html").notNull().default(""),
  css: text("css").notNull().default(""),
  js: text("js").notNull().default(""),
  files: jsonb("files").$type<PlaygroundFile[]>(),
  readOnly: boolean("read_only"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});