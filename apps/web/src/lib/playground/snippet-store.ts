/**
 * Paylaşılabilir kod parçacığı — dosya tabanlı (.data/snippets).
 */
import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import type { StoredSnippet } from "./types";
import { isValidSnippetId } from "./snippet-id";

const ROOT = path.join(process.cwd(), ".data", "snippets");

function ensureDir() {
  fs.mkdirSync(ROOT, { recursive: true });
}

export function generateShortSnippetId(): string {
  for (let i = 0; i < 8; i++) {
    const id = randomBytes(5).toString("base64url").replace(/[^a-zA-Z0-9]/g, "");
    const candidate = (id + "codelab").slice(0, 10);
    if (isValidSnippetId(candidate) && !fs.existsSync(path.join(ROOT, `${candidate}.json`))) {
      return candidate;
    }
  }
  const fallback = randomBytes(6).toString("hex").slice(0, 10);
  return fallback;
}

export function saveSnippet(input: {
  title?: string;
  html: string;
  css: string;
  js: string;
  readOnly?: boolean;
  id?: string;
}): StoredSnippet {
  ensureDir();
  const id = input.id && isValidSnippetId(input.id) ? input.id : generateShortSnippetId();
  const record: StoredSnippet = {
    id,
    title: input.title,
    html: input.html,
    css: input.css,
    js: input.js,
    readOnly: input.readOnly,
    createdAt: new Date().toISOString(),
  };
  fs.writeFileSync(path.join(ROOT, `${id}.json`), JSON.stringify(record, null, 2), "utf8");
  return record;
}

export function loadSnippet(id: string): StoredSnippet | null {
  if (!isValidSnippetId(id)) return null;
  const file = path.join(ROOT, `${id}.json`);
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, "utf8")) as StoredSnippet;
}