/**
 * Paylaşılabilir kod parçacığı — Postgres (Drizzle); development'ta DB yoksa bellek Map.
 */
import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { snippets } from "@/lib/db/schema";
import { shouldUsePostgresStore } from "@/lib/db/postgres-availability";
import type { StoredSnippet } from "./types";
import { isValidSnippetId } from "./snippet-id";

const memory = new Map<string, StoredSnippet>();

function rowToStored(row: typeof snippets.$inferSelect): StoredSnippet {
  return {
    id: row.id,
    title: row.title ?? undefined,
    html: row.html,
    css: row.css,
    js: row.js,
    readOnly: row.readOnly ?? undefined,
    createdAt: row.createdAt.toISOString(),
  };
}

async function snippetIdTaken(id: string): Promise<boolean> {
  if (await shouldUsePostgresStore()) {
    const [row] = await db
      .select({ id: snippets.id })
      .from(snippets)
      .where(eq(snippets.id, id))
      .limit(1);
    return Boolean(row);
  }
  return memory.has(id);
}

export async function generateShortSnippetId(): Promise<string> {
  for (let i = 0; i < 8; i++) {
    const raw = randomBytes(5).toString("base64url").replace(/[^a-zA-Z0-9]/g, "");
    const candidate = (raw + "codelab").slice(0, 10);
    if (isValidSnippetId(candidate) && !(await snippetIdTaken(candidate))) {
      return candidate;
    }
  }
  return randomBytes(6).toString("hex").slice(0, 10);
}

export async function saveSnippet(input: {
  title?: string;
  html: string;
  css: string;
  js: string;
  readOnly?: boolean;
  id?: string;
}): Promise<StoredSnippet> {
  const id =
    input.id && isValidSnippetId(input.id)
      ? input.id
      : await generateShortSnippetId();
  const now = new Date();

  if (await shouldUsePostgresStore()) {
    const [row] = await db
      .insert(snippets)
      .values({
        id,
        title: input.title,
        html: input.html,
        css: input.css,
        js: input.js,
        readOnly: input.readOnly,
        createdAt: now,
        updatedAt: now,
      })
      .returning();
    return rowToStored(row);
  }

  const record: StoredSnippet = {
    id,
    title: input.title,
    html: input.html,
    css: input.css,
    js: input.js,
    readOnly: input.readOnly,
    createdAt: now.toISOString(),
  };
  memory.set(id, record);
  return record;
}

export async function loadSnippet(id: string): Promise<StoredSnippet | null> {
  if (!isValidSnippetId(id)) return null;

  if (await shouldUsePostgresStore()) {
    const [row] = await db
      .select()
      .from(snippets)
      .where(eq(snippets.id, id))
      .limit(1);
    return row ? rowToStored(row) : null;
  }
  return memory.get(id) ?? null;
}