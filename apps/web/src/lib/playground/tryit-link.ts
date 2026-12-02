import type { PlaygroundSources } from "./types";

function encodeSources(sources: PlaygroundSources): string {
  const payload = { h: sources.html, c: sources.css, j: sources.js };
  const json = JSON.stringify(payload);
  if (typeof btoa !== "undefined") {
    return btoa(unescape(encodeURIComponent(json)));
  }
  return Buffer.from(json, "utf8").toString("base64url");
}

/** Ders embed'den tam sayfa editöre geçiş bağlantısı. */
export function buildTryItHref(
  lang: "html" | "css" | "javascript",
  sources?: PlaygroundSources
): string {
  if (sources) {
    return `/tryit?lang=${lang}#${encodeSources(sources)}`;
  }
  return `/tryit?lang=${lang}`;
}

export function decodeSourcesFromHash(hash: string): PlaygroundSources | null {
  const raw = hash.replace(/^#/, "");
  if (!raw) return null;
  try {
    const json =
      typeof atob !== "undefined"
        ? decodeURIComponent(escape(atob(raw)))
        : Buffer.from(raw, "base64url").toString("utf8");
    const data = JSON.parse(json) as { h?: string; c?: string; j?: string };
    return {
      html: data.h ?? "",
      css: data.c ?? "",
      js: data.j ?? "",
    };
  } catch {
    return null;
  }
}

export function lessonTryItHref(track: string, slug: string): string {
  return `/tryit?track=${encodeURIComponent(track)}&slug=${encodeURIComponent(slug)}`;
}