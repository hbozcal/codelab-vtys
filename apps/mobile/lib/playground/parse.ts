import type { PlaygroundSources } from './types';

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

function extractTagBodies(html: string, tag: 'style' | 'script'): string[] {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'gi');
  const out: string[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    out.push(m[1]?.trim() ?? '');
  }
  return out;
}

function stripTags(html: string, tag: 'style' | 'script'): string {
  return html
    .replace(new RegExp(`<${tag}[^>]*>[\\s\\S]*?<\\/${tag}>`, 'gi'), '')
    .trim();
}

export function extractFromHtmlDocument(html: string): PlaygroundSources {
  const styles = extractTagBodies(html, 'style');
  const scripts = extractTagBodies(html, 'script');
  const doc = stripTags(stripTags(html, 'style'), 'script');
  return {
    html: doc || DEFAULT_HTML_SHELL,
    css: styles.join('\n\n'),
    js: scripts.join('\n\n'),
  };
}

export function splitInitialCode(
  code: string,
  lang: 'html' | 'css' | 'javascript'
): PlaygroundSources {
  const trimmed = code.trim();
  if (!trimmed) {
    return { html: DEFAULT_HTML_SHELL, css: '', js: '' };
  }
  if (lang === 'css') {
    return { html: DEFAULT_HTML_SHELL, css: trimmed, js: '' };
  }
  if (lang === 'javascript') {
    return { html: DEFAULT_HTML_SHELL, css: '', js: trimmed };
  }
  const looksLikeDoc =
    /<!DOCTYPE/i.test(trimmed) ||
    /<html[\s>]/i.test(trimmed) ||
    /<head[\s>]/i.test(trimmed);
  if (looksLikeDoc) {
    return extractFromHtmlDocument(trimmed);
  }
  return { html: trimmed, css: '', js: '' };
}