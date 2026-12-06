import { describe, expect, it } from "vitest";
import {
  buildPreviewDocument,
  extractFromHtmlDocument,
  isTryItParentMessageOrigin,
  parseSnippetPayload,
  projectToSources,
  sourcesToProject,
  splitInitialCode,
} from "./parse";

describe("splitInitialCode", () => {
  it("css dilinde shell ile birleştirir", () => {
    const s = splitInitialCode("body { color: red; }", "css");
    expect(s.css).toContain("color: red");
    expect(s.html).toContain("<html");
  });

  it("tam HTML belgesinden style/script ayırır", () => {
    const doc = `<!DOCTYPE html><html><head><style>.a{color:blue}</style></head>
<body><script>console.log(1)</script></body></html>`;
    const s = extractFromHtmlDocument(doc);
    expect(s.css).toContain(".a");
    expect(s.js).toContain("console.log");
    expect(s.html).not.toContain("<style");
  });
});

describe("isTryItParentMessageOrigin", () => {
  it("srcdoc null origin kabul eder", () => {
    expect(isTryItParentMessageOrigin("null", "http://localhost:3000")).toBe(
      true
    );
  });

  it("eşleşen origin kabul eder", () => {
    expect(
      isTryItParentMessageOrigin("http://localhost:3000", "http://localhost:3000")
    ).toBe(true);
  });

  it("yabancı origin reddeder", () => {
    expect(
      isTryItParentMessageOrigin("https://evil.test", "http://localhost:3000")
    ).toBe(false);
  });
});

describe("buildPreviewDocument", () => {
  it("köprü scriptini enjekte eder", () => {
    const html = buildPreviewDocument({
      html: "<!DOCTYPE html><html><head></head><body><p>Hi</p></body></html>",
      css: "p{color:green}",
      js: "console.log('x')",
    });
    expect(html).toContain("codelab-console-bridge");
    expect(html).toContain("codelab-user-css");
    expect(html).toContain("codelab-user-js");
  });
});

describe("sourcesToProject", () => {
  it("üç dosya üretir", () => {
    const p = sourcesToProject({ html: "<x/>", css: "a{}", js: "1" });
    expect(p.files).toHaveLength(3);
    expect(projectToSources(p).js).toBe("1");
  });
});

describe("parseSnippetPayload", () => {
  it("boş gövdeyi reddeder", () => {
    expect(parseSnippetPayload(null).ok).toBe(false);
    expect(parseSnippetPayload({}).ok).toBe(false);
  });

  it("geçerli kodu kabul eder", () => {
    const r = parseSnippetPayload({ html: "<p/>" });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.html).toBe("<p/>");
  });
});