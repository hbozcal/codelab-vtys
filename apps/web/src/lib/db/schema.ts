import {
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
  jsonb,
} from "drizzle-orm/pg-core";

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

export const generatedSchemas = pgTable("generated_schemas", {
  id: uuid("id").defaultRandom().primaryKey(),
  sessionId: uuid("session_id").references(() => sandboxSessions.id),
  tableName: text("table_name").notNull(),
  numericCount: integer("numeric_count").notNull(),
  textCount: integer("text_count").notNull(),
  rowCount: integer("row_count").notNull(),
  script: text("script").notNull(),
  preview: jsonb("preview").$type<Record<string, string | number>[]>(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
