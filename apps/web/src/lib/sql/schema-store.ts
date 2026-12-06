/**
 * Paylaşılabilir şema depolama — Postgres (Drizzle); development'ta DB yoksa bellek Map.
 */
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { generatedSchemas } from "@/lib/db/schema";
import { shouldUsePostgresStore } from "@/lib/db/postgres-availability";
import type { SchemaTable } from "./schema-graph";
import { isPersistenceExpired } from "@/lib/persistence/policy";

export type SchemaLoadResult =
  | { status: "ok"; schema: StoredSchema }
  | { status: "missing" }
  | { status: "expired" };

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

async function deleteSchemaById(id: string): Promise<void> {
  if (await shouldUsePostgresStore()) {
    await db.delete(generatedSchemas).where(eq(generatedSchemas.id, id));
    return;
  }
  memory.delete(id);
}

export async function loadSchemaDetailed(
  id: string
): Promise<SchemaLoadResult> {
  if (await shouldUsePostgresStore()) {
    const [row] = await db
      .select()
      .from(generatedSchemas)
      .where(eq(generatedSchemas.id, id))
      .limit(1);
    if (!row) return { status: "missing" };
    if (isPersistenceExpired(row.createdAt)) {
      await deleteSchemaById(id);
      return { status: "expired" };
    }
    return { status: "ok", schema: rowToStored(row) };
  }

  const cached = memory.get(id);
  if (!cached) return { status: "missing" };
  if (isPersistenceExpired(cached.createdAt)) {
    memory.delete(id);
    return { status: "expired" };
  }
  return { status: "ok", schema: cached };
}

export async function loadSchema(id: string): Promise<StoredSchema | null> {
  const result = await loadSchemaDetailed(id);
  return result.status === "ok" ? result.schema : null;
}