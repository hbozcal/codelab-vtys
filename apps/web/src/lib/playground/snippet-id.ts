/** Paylaşım linklerinde kullanılan kısa id formatı (6–16 alfanümerik). */
const SNIPPET_ID_RE = /^[a-zA-Z0-9_-]{6,16}$/;

export function isValidSnippetId(id: string): boolean {
  return SNIPPET_ID_RE.test(id);
}

export function normalizeSnippetId(raw: string): string | null {
  const id = raw.trim();
  return isValidSnippetId(id) ? id : null;
}