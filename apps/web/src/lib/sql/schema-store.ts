/**
 * Paylaşılabilir şema depolama — dosya tabanlı (Postgres zorunlu değil).
 */
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { SchemaTable } from "./schema-graph";

export type StoredSchema = {
  id: string;
  title: string;
  script: string;
  tables: SchemaTable[];
  preview?: Record<string, unknown>[];
  createdAt: string;
};

const ROOT = path.join(process.cwd(), ".data", "schemas");

function ensureDir() {
  fs.mkdirSync(ROOT, { recursive: true });
}

export function saveSchema(input: {
  title: string;
  script: string;
  tables: SchemaTable[];
  preview?: Record<string, unknown>[];
  id?: string;
}): StoredSchema {
  ensureDir();
  const id = input.id ?? randomUUID();
  const record: StoredSchema = {
    id,
    title: input.title,
    script: input.script,
    tables: input.tables,
    preview: input.preview,
    createdAt: new Date().toISOString(),
  };
  fs.writeFileSync(path.join(ROOT, `${id}.json`), JSON.stringify(record, null, 2), "utf8");
  return record;
}

export function loadSchema(id: string): StoredSchema | null {
  const file = path.join(ROOT, `${id}.json`);
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8")) as StoredSchema;
}
