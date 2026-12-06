/**
 * Paylaşılabilir şema depolama — Postgres (Drizzle); development'ta DB yoksa bellek Map.
 */
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { generatedSchemas } from "@/lib/db/schema";
import { shouldUsePostgresStore } from "@/lib/db/postgres-availability";
import type { SchemaTable } from "./schema-graph";

export type StoredSchema = {
  id: string;
  title: string;
  script: string;
  tables: SchemaTable[];
  preview?: Record<string, unknown>[];
  createdAt: string;
};

const memory = new Map<string, StoredSchema>();

function rowToStored(row: typeof generatedSchemas.$inferSelect): StoredSchema {
  return {
    id: row.id,
    title: row.title,
    script: row.script,
    tables: row.tables,
    preview: row.preview ?? undefined,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function saveSchema(input: {
  title: string;
  script: string;
  tables: SchemaTable[];
  preview?: Record<string, unknown>[];
  id?: string;
}): Promise<StoredSchema> {
  const id = input.id ?? randomUUID();
  const createdAt = new Date();

  if (await shouldUsePostgresStore()) {
    const [row] = await db
      .insert(generatedSchemas)
      .values({
        id,
        title: input.title,
        script: input.script,
        tables: input.tables,
        preview: input.preview,
        createdAt,
      })
      .returning();
    return rowToStored(row);
  }

  const record: StoredSchema = {
    id,
    title: input.title,
    script: input.script,
    tables: input.tables,
    preview: input.preview,
    createdAt: createdAt.toISOString(),
  };
  memory.set(id, record);
  return record;
}

export async function loadSchema(id: string): Promise<StoredSchema | null> {
  if (await shouldUsePostgresStore()) {
    const [row] = await db
      .select()
      .from(generatedSchemas)
      .where(eq(generatedSchemas.id, id))
      .limit(1);
    return row ? rowToStored(row) : null;
  }
  return memory.get(id) ?? null;
}