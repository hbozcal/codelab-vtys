import { SESSION_COOKIE } from "@/lib/session-constants";

/** Tarayıcıda codelab_session çerezini / localStorage ile senkron tutar. */
export function ensureClientSession(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(SESSION_COOKIE);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(SESSION_COOKIE, id);
  }
  document.cookie = `${SESSION_COOKIE}=${id}; path=/; max-age=2592000; SameSite=Lax`;
  return id;
}