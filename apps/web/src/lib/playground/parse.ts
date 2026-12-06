import type {
  PlaygroundFile,
  PlaygroundProject,
  PlaygroundSources,
  PlaygroundTabLanguage,
} from "./types";

const DEFAULT_HTML_SHELL = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <title>Try it</title>
</head>
<body>
  <div id="app"></div>
</body>
</html>`;

export function defaultHtmlShell(): string {
  return DEFAULT_HTML_SHELL;
}

export function sourcesToProject(
  sources: PlaygroundSources,
  title?: string
): PlaygroundProject {
  const files: PlaygroundFile[] = [
    { path: "index.html", content: sources.html, language: "html" },
    { path: "styles.css", content: sources.css, language: "css" },
    { path: "script.js", content: sources.js, language: "javascript" },
  ];
  return { title, files };
}

export function projectToSources(project: PlaygroundProject): PlaygroundSources {
  const byLang = (lang: PlaygroundTabLanguage) =>
    project.files.find((f) => f.language === lang)?.content ??
    project.files.find((f) => f.path.endsWith(`.${lang === "javascript" ? "js" : lang}`))
      ?.content ??
    "";

  return {
    html: byLang("html") || DEFAULT_HTML_SHELL,
    css: byLang("css"),
    js: byLang("javascript"),
  };
}

function extractTagBodies(html: string, tag: "style" | "script"): string[] {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "gi");
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    out.push(m[1]?.trim() ?? "");
  }
  return out;
}

function stripTags(html: string, tag: "style" | "script"): string {
  return html
    .replace(new RegExp(`<${tag}[^>]*>[\\s\\S]*?<\\/${tag}>`, "gi"), "")
    .trim();
}

/** Tam HTML belgesinden sekme içeriklerini ayırır. */
export function extractFromHtmlDocument(html: string): PlaygroundSources {
  const styles = extractTagBodies(html, "style");
  const scripts = extractTagBodies(html, "script");
  const doc = stripTags(stripTags(html, "style"), "script");
  return {
    html: doc || DEFAULT_HTML_SHELL,
    css: styles.join("\n\n"),
    js: scripts.join("\n\n"),
  };
}

export function splitInitialCode(
  code: string,
  lang: "html" | "css" | "javascript"
): PlaygroundSources {
  const trimmed = code.trim();
  if (!trimmed) {
    return { html: DEFAULT_HTML_SHELL, css: "", js: "" };
  }
  if (lang === "css") {
    return { html: DEFAULT_HTML_SHELL, css: trimmed, js: "" };
  }
  if (lang === "javascript") {
    return { html: DEFAULT_HTML_SHELL, css: "", js: trimmed };
  }
  const looksLikeDoc =
    /<!DOCTYPE/i.test(trimmed) ||
    /<html[\s>]/i.test(trimmed) ||
    /<head[\s>]/i.test(trimmed);
  if (looksLikeDoc) {
    return extractFromHtmlDocument(trimmed);
  }
  return { html: trimmed, css: "", js: "" };
}

export const RUN_TIMEOUT_MS = 8000;
export const HEARTBEAT_MS = 400;

/**
 * srcdoc iframe postMessage kaynağı: modern tarayıcılar "null" döndürür.
 * Doğrudan parent origin ile eşleşme de kabul edilir.
 */
export function isTryItParentMessageOrigin(
  eventOrigin: string,
  parentOrigin: string
): boolean {
  if (eventOrigin === "null") return true;
  if (!parentOrigin) return false;
  return eventOrigin === parentOrigin;
}

/** iframe içinde konsol ve hata yakalama + heartbeat. */
export function buildConsoleBridgeScript(parentOrigin?: string): string {
  const targetOrigin = parentOrigin
    ? JSON.stringify(parentOrigin)
    : '"*"';
  return `
(function () {
  var ORIGIN_MARK = "codelab-tryit";
  var TARGET_ORIGIN = ${targetOrigin};
  function serialize(v) {
    try {
      if (typeof v === "string") return v;
      return JSON.stringify(v);
    } catch (e) {
      return String(v);
    }
  }
  function post(level, parts, extra) {
  try {
    parent.postMessage(
      Object.assign(
        { source: ORIGIN_MARK, type: "console", level: level, parts: parts.map(serialize) },
        extra || {}
      ),
      TARGET_ORIGIN
    );
  } catch (e) { /* ignore */ }
  }
  ["log", "warn", "error"].forEach(function (level) {
    var orig = console[level];
    console[level] = function () {
      var parts = Array.prototype.slice.call(arguments);
      post(level, parts);
      return orig.apply(console, parts);
    };
  });
  window.addEventListener("error", function (ev) {
    post("error", [ev.message || "Hata"], {
      line: ev.lineno,
      column: ev.colno,
      stack: ev.error && ev.error.stack ? String(ev.error.stack) : undefined,
    });
  });
  window.addEventListener("unhandledrejection", function (ev) {
    post("error", [String(ev.reason)]);
  });
  setInterval(function () {
    try {
      parent.postMessage({ source: ORIGIN_MARK, type: "heartbeat" }, TARGET_ORIGIN);
    } catch (e) { /* ignore */ }
  }, ${HEARTBEAT_MS});
})();
`;
}

/** Önizleme belgesi: harici CSS/JS enjekte, konsol köprüsü dahil. */
export function buildPreviewDocument(
  sources: PlaygroundSources,
  options?: { parentOrigin?: string }
): string {
  const bridge = buildConsoleBridgeScript(options?.parentOrigin);
  const html = sources.html.trim();
  const cssBlock = sources.css.trim()
    ? `<style id="codelab-user-css">\n${sources.css}\n</style>`
    : "";
  const jsBlock = sources.js.trim()
    ? `<script id="codelab-user-js">\n${sources.js}\n</script>`
    : "";

  const csp =
    "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; base-uri 'none'; form-action 'none';\">";
  const inject = `${csp}\n${cssBlock}\n<script id="codelab-console-bridge">\n${bridge}\n</script>\n${jsBlock}`;

  if (/<\/head>/i.test(html)) {
    return html.replace(/<\/head>/i, `${inject}\n</head>`);
  }
  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, `${inject}\n</body>`);
  }
  if (/<html[\s>]/i.test(html)) {
    return html.replace(/<html([^>]*)>/i, `<html$1><head></head><body>${inject}</body>`);
  }
  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8" />
  <title>Önizleme</title>
</head>
<body>
${html}
${inject}
</body>
</html>`;
}

export const IFRAME_MESSAGE_SOURCE = "codelab-tryit";

export function parseSnippetPayload(body: unknown):
  | { ok: true; data: { title?: string; html: string; css: string; js: string; readOnly?: boolean } }
  | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Geçersiz gövde." };
  }
  const b = body as Record<string, unknown>;
  const html = typeof b.html === "string" ? b.html : "";
  const css = typeof b.css === "string" ? b.css : "";
  const js = typeof b.js === "string" ? b.js : "";
  if (!html && !css && !js) {
    return { ok: false, error: "En az bir kod alanı gerekli." };
  }
  const title = typeof b.title === "string" ? b.title.slice(0, 120) : undefined;
  const readOnly = b.readOnly === true;
  const max = 120_000;
  if (html.length > max || css.length > max || js.length > max) {
    return { ok: false, error: "Kod çok uzun." };
  }
  return { ok: true, data: { title, html, css, js, readOnly } };
}