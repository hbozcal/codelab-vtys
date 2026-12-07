import type { PlaygroundSources } from './types';

export const IFRAME_MESSAGE_SOURCE = 'codelab-tryit';
export const RUN_TIMEOUT_MS = 8000;
const HEARTBEAT_MS = 400;

/** React Native WebView: konsol ve hata yakalama. */
function buildMobileConsoleBridgeScript(): string {
  return `
(function () {
  var ORIGIN_MARK = ${JSON.stringify(IFRAME_MESSAGE_SOURCE)};
  function serialize(v) {
    try {
      if (typeof v === "string") return v;
      return JSON.stringify(v);
    } catch (e) {
      return String(v);
    }
  }
  function emit(payload) {
    try {
      var body = JSON.stringify(payload);
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(body);
      }
    } catch (e) { /* ignore */ }
  }
  function post(level, parts, extra) {
    emit(Object.assign(
      { source: ORIGIN_MARK, type: "console", level: level, parts: parts.map(serialize) },
      extra || {}
    ));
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
    emit({ source: ORIGIN_MARK, type: "heartbeat" });
  }, ${HEARTBEAT_MS});
})();
`;
}

export function buildPreviewDocument(sources: PlaygroundSources): string {
  const bridge = buildMobileConsoleBridgeScript();
  const html = sources.html.trim();
  const cssBlock = sources.css.trim()
    ? `<style id="codelab-user-css">\n${sources.css}\n</style>`
  : '';
  const jsBlock = sources.js.trim()
    ? `<script id="codelab-user-js">\n${sources.js}\n</script>`
    : '';

  const csp =
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; base-uri \'none\'; form-action \'none\';">';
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