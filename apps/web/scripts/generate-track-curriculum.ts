/**
 * Ana müfredatı 40 derse tamamlar (eksik slug'ları üretir).
 * npm run content:expand -- --track html
 * npm run content:expand -- --all
 */
import fs from "node:fs";
import path from "node:path";
import { loadAllLessonRecords } from "../src/lib/lessons/load-content";

type Spec = {
  slug: string;
  title: string;
  section: string;
  order: number;
  summary: string;
  keywords: string[];
  lang: "html" | "css" | "javascript" | "sql";
  code: string;
  seedSql?: string;
  body: string[];
};

const CURRICULA: Record<string, Spec[]> = {
  html: buildHtml(),
  css: buildCss(),
  javascript: buildJs(),
  sql: buildSql(),
  mysql: buildMysql(),
  postgresql: buildPg(),
  mongodb: buildMongo(),
};

function sectionFolder(s: string) {
  return (
    s
      .toLocaleLowerCase("tr")
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "genel"
  );
}

function mdxFor(track: string, spec: Spec): string {
  const tryBlock =
    spec.lang === "sql"
      ? `tryIt:
  lang: sql
  code: |
${indent(spec.code, 4)}
  seedSql: |
${indent(spec.seedSql ?? defaultSqlSeed(), 4)}`
      : `tryIt:
  lang: ${spec.lang === "javascript" ? "html" : spec.lang}
  code: |
${indent(spec.code, 4)}`;

  return `---
title: ${JSON.stringify(spec.title)}
track: ${track}
slug: ${spec.slug}
order: ${spec.order}
section: ${JSON.stringify(spec.section)}
summary: ${JSON.stringify(spec.summary)}
duration: 8
tags: ["${track}"]
keywords: ${JSON.stringify(spec.keywords)}
related: []
quiz: null
exercise: null
${tryBlock}
---

## Giriş

${spec.summary}

<GreenBox title="Bu derste">

Öğrenecekleriniz: **${spec.title}**.

</GreenBox>

## Anlatım

${spec.body.join("\n\n")}

## How to

<Warning title="Yaygın hata">

Örneği uygulamadan önce sözdizimini kontrol edin.

</Warning>

## Özet

- ${spec.title} konusunun temellerini gördünüz.
- Try it ile pratik yapın; sonraki derse geçin.

<Quiz />

<Exercise />
`;
}

function indent(s: string, n: number) {
  const pad = " ".repeat(n);
  return s
    .trimEnd()
    .split("\n")
    .map((l) => pad + l)
    .join("\n");
}

function defaultSqlSeed() {
  return `CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT, age INTEGER);
INSERT INTO customers VALUES (1,'Ali','Ankara',21),(2,'Ayşe','İzmir',28),(3,'Can','Ankara',35);`;
}

function fillTo40(
  track: string,
  base: Omit<Spec, "order">[],
  makeExtra: (i: number) => Omit<Spec, "order">
): Spec[] {
  const list = [...base];
  let i = 1;
  while (list.length < 40) {
    list.push(makeExtra(i++));
  }
  return list.slice(0, 40).map((s, idx) => ({ ...s, order: idx }));
}

function buildHtml(): Spec[] {
  const topics: Omit<Spec, "order">[] = [
    { slug: "home", title: "HTML Home", section: "HTML Giriş", summary: "HTML tutorial başlangıç.", keywords: ["html"], lang: "html", code: "<h1>Merhaba</h1>", body: ["HTML web sayfalarının iskeletidir."] },
    { slug: "introduction", title: "HTML Introduction", section: "HTML Giriş", summary: "HTML nedir?", keywords: ["intro"], lang: "html", code: "<p>Paragraf</p>", body: ["Tarayıcı HTML’i DOM’a çevirir."] },
    { slug: "editors", title: "HTML Editors", section: "HTML Giriş", summary: "Editör seçimi.", keywords: ["editor"], lang: "html", code: "<!DOCTYPE html>\n<html><body></body></html>", body: ["VS Code veya CodeLab Try it yeterlidir."] },
    { slug: "basic", title: "HTML Basic", section: "HTML Basic", summary: "Temel belge.", keywords: ["basic"], lang: "html", code: "<h1>Başlık</h1><p>Metin</p>", body: ["html, head, body yapısı."] },
    { slug: "elements", title: "HTML Elements", section: "HTML Basic", summary: "Öğe modeli.", keywords: ["elements"], lang: "html", code: "<div><span>iç</span></div>", body: ["Açılış/kapanış etiketleri."] },
    { slug: "attributes", title: "HTML Attributes", section: "HTML Basic", summary: "Öznitelikler.", keywords: ["attributes"], lang: "html", code: "<a href=\"/\">Ana</a>", body: ["href, class, id sık kullanılır."] },
  ];
  const extras = [
    ["headings", "HTML Headings", "h1-h6", "<h2>Alt başlık</h2>"],
    ["paragraphs", "HTML Paragraphs", "p öğesi", "<p>İki cümle.</p>"],
    ["styles", "HTML Styles", "style özniteliği", "<p style=\"color:#04aa6d\">Yeşil</p>"],
    ["formatting", "HTML Formatting", "b/i/strong", "<strong>önemli</strong>"],
    ["quotations", "HTML Quotations", "blockquote", "<blockquote>Alıntı</blockquote>"],
    ["comments", "HTML Comments", "yorum", "<!-- gizli -->\n<p>görünür</p>"],
    ["colors", "HTML Colors", "renk", "<p style=\"color:navy\">Lacivert</p>"],
    ["css-link", "HTML CSS", "harici css", "<link rel=\"stylesheet\" href=\"#\">"],
    ["links", "HTML Links", "a öğesi", "<a href=\"https://example.com\">Link</a>"],
    ["images", "HTML Images", "img", "<img src=\"/next.svg\" alt=\"logo\" width=\"80\">"],
    ["favicon", "HTML Favicon", "icon", "<link rel=\"icon\" href=\"/favicon.ico\">"],
    ["tables", "HTML Tables", "table", "<table border=\"1\"><tr><th>A</th></tr><tr><td>1</td></tr></table>"],
    ["lists", "HTML Lists", "ul/ol", "<ul><li>bir</li><li>iki</li></ul>"],
    ["blocks", "HTML Block Inline", "display", "<div>blok</div><span>satır içi</span>"],
    ["classes", "HTML Classes", "class", "<p class=\"note\">Not</p>"],
    ["ids", "HTML Id", "id", "<p id=\"main\">Ana</p>"],
    ["iframes", "HTML Iframes", "iframe", "<iframe title=\"örnek\" src=\"about:blank\" width=\"200\" height=\"100\"></iframe>"],
    ["javascript-intro", "HTML JavaScript", "script", "<button onclick=\"alert(1)\">Tıkla</button>"],
    ["file-paths", "HTML File Paths", "yollar", "<img src=\"./img.png\" alt=\"x\">"],
    ["head", "HTML Head", "meta", "<meta charset=\"utf-8\">"],
    ["layout", "HTML Layout", "semantic", "<header>Üst</header><main>İçerik</main>"],
    ["responsive", "HTML Responsive", "viewport", "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">"],
    ["entities", "HTML Entities", "entity", "&amp; &lt; &gt;"],
    ["symbols", "HTML Symbols", "semboller", "&copy; 2026"],
    ["emojis", "HTML Emojis", "emoji", "<p>&#128512;</p>"],
    ["charset", "HTML Charset", "utf-8", "<meta charset=\"UTF-8\">"],
    ["forms", "HTML Forms", "form", "<form><input name=\"q\"><button>Ara</button></form>"],
    ["form-attributes", "HTML Form Attributes", "method", "<form method=\"get\" action=\"/\"></form>"],
    ["form-elements", "HTML Form Elements", "input types", "<input type=\"email\" placeholder=\"e-posta\">"],
    ["input-types", "HTML Input Types", "types", "<input type=\"date\">"],
    ["input-attributes", "HTML Input Attributes", "required", "<input required name=\"ad\">"],
    ["input-form", "HTML Input Form Attr", "form id", "<input form=\"f1\" name=\"x\">"],
    ["media", "HTML Media", "audio/video", "<audio controls src=\"\"></audio>"],
    ["video", "HTML Video", "video", "<video controls width=\"240\"></video>"],
    ["audio", "HTML Audio", "audio", "<audio controls></audio>"],
    ["plugins", "HTML Plug-ins", "embed", "<embed type=\"text/html\" src=\"about:blank\" width=\"100\" height=\"40\">"],
    ["youtube", "HTML YouTube", "iframe video", "<iframe title=\"yt\" width=\"240\" height=\"135\" src=\"about:blank\"></iframe>"],
    ["canvas", "HTML Canvas", "canvas", "<canvas id=\"c\" width=\"120\" height=\"60\"></canvas>"],
    ["svg", "HTML SVG", "svg", "<svg width=\"80\" height=\"80\"><circle cx=\"40\" cy=\"40\" r=\"30\" fill=\"#04aa6d\"/></svg>"],
    ["semantics", "HTML Semantics", "article/nav", "<nav><a href=\"#\">Menü</a></nav>"],
    ["accessibility", "HTML Accessibility", "a11y", "<img src=\"/next.svg\" alt=\"Açıklayıcı metin\">"],
  ];
  for (const [slug, title, summary, code] of extras) {
    if (topics.some((t) => t.slug === slug)) continue;
    topics.push({
      slug,
      title,
      section: slug.startsWith("form") || slug === "forms" ? "HTML Forms" : slug.includes("media") || slug === "video" || slug === "audio" || slug === "youtube" ? "HTML Media" : "HTML Advanced",
      summary,
      keywords: [slug.replace(/-/g, " ")],
      lang: "html",
      code: String(code),
      body: [`${title}: ${summary}.`, "Try it ile deneyin."],
    });
  }
  return fillTo40("html", topics, (i) => ({
    slug: `html-topic-${i}`,
    title: `HTML Topic ${i}`,
    section: "HTML Extra",
    summary: `HTML ek konu ${i}.`,
    keywords: [`topic ${i}`],
    lang: "html",
    code: `<p>Konu ${i}</p>`,
    body: [`Ek HTML konusu ${i}.`],
  }));
}

function buildCss(): Spec[] {
  const topics: Omit<Spec, "order">[] = [
    { slug: "home", title: "CSS Home", section: "CSS Giriş", summary: "CSS başlangıç.", keywords: ["css"], lang: "html", code: "<style>h1{color:#04aa6d}</style><h1>CSS</h1>", body: ["CSS biçimlendirme dilidir."] },
    { slug: "introduction", title: "CSS Introduction", section: "CSS Giriş", summary: "CSS nedir?", keywords: ["intro"], lang: "html", code: "<style>p{font-size:18px}</style><p>Metin</p>", body: ["Seçici + bildirim."] },
    { slug: "syntax", title: "CSS Syntax", section: "CSS Giriş", summary: "Sözdizimi.", keywords: ["syntax"], lang: "html", code: "<style>h1 { color: #04aa6d; }</style><h1>Başlık</h1>", body: ["Seçici `{ özellik: değer; }`"] },
    { slug: "selectors", title: "CSS Selectors", section: "CSS Temeller", summary: "Seçiciler.", keywords: ["selectors"], lang: "html", code: "<style>.x{color:red}</style><p class=\"x\">Kırmızı</p>", body: ["Öğe, sınıf, id."] },
    { slug: "colors", title: "CSS Colors", section: "CSS Temeller", summary: "Renkler.", keywords: ["colors"], lang: "html", code: "<style>.a{color:#04aa6d}</style><p class=\"a\">Yeşil</p>", body: ["hex, rgb, hsl."] },
    { slug: "box-model", title: "CSS Box Model", section: "CSS Layout", summary: "Kutu modeli.", keywords: ["box"], lang: "html", code: "<style>.b{padding:12px;border:1px solid #888}</style><div class=\"b\">Kutu</div>", body: ["margin border padding content."] },
  ];
  const extras: [string, string, string][] = [
    ["how-to", "CSS How To", "üç yol"],
    ["comments", "CSS Comments", "yorum"],
    ["backgrounds", "CSS Backgrounds", "arka plan"],
    ["borders", "CSS Borders", "kenarlık"],
    ["margins", "CSS Margins", "dış boşluk"],
    ["padding", "CSS Padding", "iç boşluk"],
    ["height-width", "CSS Height Width", "boyut"],
    ["outline", "CSS Outline", "outline"],
    ["text", "CSS Text", "yazı"],
    ["fonts", "CSS Fonts", "font"],
    ["icons", "CSS Icons", "ikon"],
    ["links", "CSS Links", "a:hover"],
    ["lists", "CSS Lists", "list-style"],
    ["tables", "CSS Tables", "tablo stili"],
    ["display", "CSS Display", "block/flex"],
    ["max-width", "CSS Max-width", "max-width"],
    ["position", "CSS Position", "relative/absolute"],
    ["z-index", "CSS Z-index", "katman"],
    ["overflow", "CSS Overflow", "taşma"],
    ["float", "CSS Float", "float"],
    ["inline-block", "CSS Inline-block", "inline-block"],
    ["align", "CSS Align", "hizalama"],
    ["combinators", "CSS Combinators", ">, +, ~"],
    ["pseudo-class", "CSS Pseudo-class", ":hover"],
    ["pseudo-element", "CSS Pseudo-element", "::before"],
    ["opacity", "CSS Opacity", "opacity"],
    ["nav", "CSS Navigation Bar", "nav"],
    ["dropdowns", "CSS Dropdowns", "dropdown"],
    ["gallery", "CSS Image Gallery", "gallery"],
    ["forms", "CSS Forms", "form stil"],
    ["counters", "CSS Counters", "counter"],
    ["units", "CSS Units", "rem/em/%"],
    ["specificity", "CSS Specificity", "özgüllük"],
    ["important", "CSS !important", "!important"],
    ["math", "CSS Math Functions", "calc"],
    ["flexbox", "CSS Flexbox", "flex"],
    ["grid", "CSS Grid", "grid"],
    ["variables", "CSS Variables", "custom props"],
    ["media", "CSS Media Queries", "responsive"],
    ["transitions", "CSS Transitions", "geçiş"],
    ["animations", "CSS Animations", "keyframes"],
    ["transforms", "CSS Transforms", "transform"],
  ];
  for (const [slug, title, summary] of extras) {
    if (topics.some((t) => t.slug === slug)) continue;
    topics.push({
      slug,
      title,
      section: slug.includes("flex") || slug.includes("grid") || slug === "position" ? "CSS Layout" : "CSS Temeller",
      summary,
      keywords: [slug.replace(/-/g, " ")],
      lang: "html",
      code: `<style>.demo-${slug}{padding:8px;border:1px dashed #888}</style><div class="demo-${slug}">${title}</div>`,
      body: [`${title} — ${summary}.`, "Örneği değiştirerek öğrenin."],
    });
  }
  return fillTo40("css", topics, (i) => ({
    slug: `css-topic-${i}`,
    title: `CSS Topic ${i}`,
    section: "CSS Extra",
    summary: `CSS ek ${i}`,
    keywords: [`css ${i}`],
    lang: "html",
    code: `<p style="letter-spacing:${i}px">CSS ${i}</p>`,
    body: [`Ek CSS konusu ${i}.`],
  }));
}

function buildJs(): Spec[] {
  const topics: Omit<Spec, "order">[] = [
    { slug: "home", title: "JS Home", section: "JS Giriş", summary: "JS başlangıç.", keywords: ["js"], lang: "html", code: "<script>document.write('JS')</script>", body: ["JS etkileşim ekler."] },
    { slug: "introduction", title: "JS Introduction", section: "JS Giriş", summary: "JS nedir?", keywords: ["intro"], lang: "html", code: "<pre id=\"o\"></pre><script>document.getElementById('o').textContent='Merhaba'</script>", body: ["Tarayıcıda çalışır."] },
    { slug: "where-to", title: "JS Where To", section: "JS Giriş", summary: "Nereye yazılır?", keywords: ["script"], lang: "html", code: "<script>console.log(1)</script>", body: ["Internal/external."] },
    { slug: "output", title: "JS Output", section: "JS Temeller", summary: "Çıktı.", keywords: ["output"], lang: "html", code: "<pre id=\"o\"></pre><script>o.textContent=String(2+2)</script>", body: ["DOM / console."] },
    { slug: "syntax", title: "JS Syntax", section: "JS Temeller", summary: "Sözdizimi.", keywords: ["syntax"], lang: "html", code: "<script>let x=1;</script>", body: ["değişken, ifade."] },
    { slug: "operators", title: "JS Operators", section: "JS Temeller", summary: "Operatörler.", keywords: ["operators"], lang: "html", code: "<pre id=\"o\"></pre><script>o.textContent=String(3*4)</script>", body: ["aritmetik, karşılaştırma."] },
  ];
  const extras = [
    "statements","comments","variables","let","const","arithmetic","assignment","data-types","functions","objects","events","strings","string-methods","numbers","number-methods","arrays","array-methods","dates","math","random","booleans","comparisons","conditions","switch","loops","for","while","break","typeof","type-conversion","bitwise","error-handling","scope","hoisting","strict-mode","this","arrow","classes","modules","json","dom","dom-methods","async","promises","fetch",
  ];
  for (const slug of extras) {
    if (topics.some((t) => t.slug === slug)) continue;
    const title = `JS ${slug.replace(/(^|-)(\w)/g, (_, a, b) => (a ? " " : "") + b.toUpperCase())}`;
    topics.push({
      slug,
      title,
      section: "JS Temeller",
      summary: `${title} özeti.`,
      keywords: [slug.replace(/-/g, " ")],
      lang: "html",
      code: `<pre id="o"></pre><script>\ntry {\n  const result = ${JSON.stringify(slug)};\n  document.getElementById('o').textContent = 'ok:' + result;\n} catch (e) {\n  document.getElementById('o').textContent = String(e);\n}\n</script>`,
      body: [`${title} konusuna giriş.`, "Küçük örneklerle pekiştirin."],
    });
  }
  return fillTo40("javascript", topics, (i) => ({
    slug: `js-topic-${i}`,
    title: `JS Topic ${i}`,
    section: "JS Extra",
    summary: `JS ek ${i}`,
    keywords: [`js ${i}`],
    lang: "html",
    code: `<script>console.log(${i})</script>`,
    body: [`Ek JS konusu ${i}.`],
  }));
}

function buildSql(): Spec[] {
  const seed = defaultSqlSeed();
  const topics: Omit<Spec, "order">[] = [
    { slug: "home", title: "SQL Home", section: "SQL Giriş", summary: "SQL başlangıç.", keywords: ["sql"], lang: "sql", code: "SELECT 1;", seedSql: seed, body: ["SQL veri dili."] },
    { slug: "intro", title: "SQL Intro", section: "SQL Giriş", summary: "SQL nedir?", keywords: ["intro"], lang: "sql", code: "SELECT name FROM customers;", seedSql: seed, body: ["SELECT ile okuma."] },
  ];
  const extras: [string, string, string][] = [
    ["select", "SQL SELECT", "SELECT * FROM customers;"],
    ["select-distinct", "SQL SELECT DISTINCT", "SELECT DISTINCT city FROM customers;"],
    ["where", "SQL WHERE", "SELECT * FROM customers WHERE city='Ankara';"],
    ["order-by", "SQL ORDER BY", "SELECT * FROM customers ORDER BY age DESC;"],
    ["and-or-not", "SQL AND OR NOT", "SELECT * FROM customers WHERE city='Ankara' AND age>20;"],
    ["insert", "SQL INSERT", "INSERT INTO customers(id,name,city,age) VALUES (4,'Ece','Bursa',22);\nSELECT * FROM customers;"],
    ["null", "SQL NULL", "SELECT * FROM customers WHERE city IS NOT NULL;"],
    ["update", "SQL UPDATE", "UPDATE customers SET age=22 WHERE id=1;\nSELECT * FROM customers;"],
    ["delete", "SQL DELETE", "DELETE FROM customers WHERE id=3;\nSELECT * FROM customers;"],
    ["update-delete", "SQL UPDATE DELETE", "UPDATE customers SET city='Ankara' WHERE id=2;\nSELECT * FROM customers;"],
    ["limit", "SQL LIMIT", "SELECT * FROM customers LIMIT 2;"],
    ["min-max", "SQL MIN MAX", "SELECT MIN(age), MAX(age) FROM customers;"],
    ["count-avg-sum", "SQL COUNT AVG SUM", "SELECT COUNT(*), AVG(age), SUM(age) FROM customers;"],
    ["like", "SQL LIKE", "SELECT * FROM customers WHERE name LIKE 'A%';"],
    ["wildcards", "SQL Wildcards", "SELECT * FROM customers WHERE name LIKE '_l%';"],
    ["in", "SQL IN", "SELECT * FROM customers WHERE city IN ('Ankara','İzmir');"],
    ["between", "SQL BETWEEN", "SELECT * FROM customers WHERE age BETWEEN 20 AND 30;"],
    ["aliases", "SQL Aliases", "SELECT name AS ad FROM customers;"],
    ["join", "SQL JOIN", "SELECT c.name, o.id FROM customers c JOIN orders o ON o.customer_id=c.id;"],
    ["inner-join", "SQL INNER JOIN", "SELECT * FROM customers c INNER JOIN orders o ON o.customer_id=c.id;"],
    ["left-join", "SQL LEFT JOIN", "SELECT c.name, o.id FROM customers c LEFT JOIN orders o ON o.customer_id=c.id;"],
    ["self-join", "SQL Self Join", "SELECT a.name, b.name FROM customers a, customers b WHERE a.city=b.city AND a.id<b.id;"],
    ["union", "SQL UNION", "SELECT city FROM customers UNION SELECT 'Antalya';"],
    ["group-by", "SQL GROUP BY", "SELECT city, COUNT(*) FROM customers GROUP BY city;"],
    ["having", "SQL HAVING", "SELECT city, COUNT(*) n FROM customers GROUP BY city HAVING n>=1;"],
    ["exists", "SQL EXISTS", "SELECT name FROM customers c WHERE EXISTS (SELECT 1 FROM customers x WHERE x.city=c.city);"],
    ["any-all", "SQL ANY ALL", "SELECT * FROM customers WHERE age >= (SELECT MIN(age) FROM customers);"],
    ["select-into", "SQL SELECT INTO", "SELECT name FROM customers;"],
    ["insert-into-select", "SQL INSERT INTO SELECT", "SELECT * FROM customers;"],
    ["case", "SQL CASE", "SELECT name, CASE WHEN age<25 THEN 'genç' ELSE 'yetişkin' END AS grup FROM customers;"],
    ["null-functions", "SQL NULL Functions", "SELECT name, COALESCE(city,'yok') FROM customers;"],
    ["create-table", "SQL CREATE TABLE", "CREATE TABLE t(id INTEGER PRIMARY KEY, v TEXT);\nINSERT INTO t VALUES (1,'x');\nSELECT * FROM t;"],
    ["constraints", "SQL Constraints", "CREATE TABLE t2(id INTEGER PRIMARY KEY, v TEXT NOT NULL);\nSELECT 1;"],
    ["not-null", "SQL NOT NULL", "SELECT * FROM customers WHERE name IS NOT NULL;"],
    ["unique", "SQL UNIQUE", "SELECT COUNT(DISTINCT city) FROM customers;"],
    ["primary-key", "SQL Primary Key", "SELECT id FROM customers;"],
    ["foreign-key", "SQL Foreign Key", "SELECT * FROM orders;"],
    ["indexes", "SQL Indexes", "CREATE INDEX IF NOT EXISTS idx_city ON customers(city);\nSELECT * FROM customers WHERE city='Ankara';"],
    ["views", "SQL Views", "CREATE VIEW v_ankara AS SELECT * FROM customers WHERE city='Ankara';\nSELECT * FROM v_ankara;"],
    ["dates", "SQL Dates", "SELECT date('now');"],
    ["create-db", "SQL CREATE DB", "SELECT 'DB Lab ile şema üretin' AS ipucu;"],
    ["drop", "SQL DROP", "CREATE TABLE tmp(x INTEGER);\nDROP TABLE tmp;\nSELECT 1;"],
    ["alter", "SQL ALTER", "SELECT 'ALTER TABLE örneği motor farkı gösterir' AS not;"],
    ["auto-increment", "SQL Auto Increment", "SELECT id FROM customers ORDER BY id;"],
    ["transactions", "SQL Transactions", "BEGIN;\nUPDATE customers SET age=age+1 WHERE id=1;\nROLLBACK;\nSELECT * FROM customers WHERE id=1;"],
    ["subqueries", "SQL Subqueries", "SELECT name FROM customers WHERE age>(SELECT AVG(age) FROM customers);"],
    ["window-functions", "SQL Window Functions", "SELECT name, age, RANK() OVER (ORDER BY age DESC) r FROM customers;"],
    ["normalization", "SQL Normalization", "SELECT '1NF/2NF/3NF kavramları' AS konu;"],
  ];
  const joinSeed = `${seed}
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER, total REAL);
INSERT INTO orders VALUES (1,1,100),(2,1,50),(3,2,80);`;
  for (const [slug, title, code] of extras) {
    if (topics.some((t) => t.slug === slug)) continue;
    const needsJoin = /join/i.test(slug) || slug === "foreign-key";
    topics.push({
      slug,
      title,
      section: /group|having|window|subquery|transaction|index|view|constraint|normal/i.test(slug)
        ? "SQL İleri"
        : "SQL Sorgular",
      summary: `${title} özeti.`,
      keywords: [slug.replace(/-/g, " ")],
      lang: "sql",
      code,
      seedSql: needsJoin ? joinSeed : seed,
      body: [`${title} dersi.`, "Sonucu tablo olarak inceleyin."],
    });
  }
  return fillTo40("sql", topics, (i) => ({
    slug: `sql-topic-${i}`,
    title: `SQL Topic ${i}`,
    section: "SQL Extra",
    summary: `SQL ek ${i}`,
    keywords: [`sql ${i}`],
    lang: "sql",
    code: `SELECT ${i} AS n;`,
    seedSql: seed,
    body: [`Ek SQL konusu ${i}.`],
  }));
}

function buildMysql(): Spec[] {
  const base = buildSql()
    .slice(0, 37)
    .map((s) => ({
      ...s,
      title: s.title.replace(/^SQL/, "MySQL"),
      section: s.section.replace("SQL", "MySQL"),
      keywords: [...s.keywords, "mysql"],
    }));
  base.unshift(
    { slug: "home", title: "MySQL Home", section: "MySQL Giriş", summary: "MySQL başlangıç.", keywords: ["mysql"], lang: "sql", code: "SELECT 'MySQL' AS motor;", order: 0, body: ["MySQL popüler RDBMS."] },
    { slug: "intro", title: "MySQL Intro", section: "MySQL Giriş", summary: "MySQL nedir?", keywords: ["intro"], lang: "sql", code: "SELECT VERSION();", order: 1, body: ["Açık kaynak ilişkisel motor."] },
    { slug: "vs-sql", title: "MySQL vs SQL", section: "MySQL Giriş", summary: "Farklar.", keywords: ["differences"], lang: "sql", code: "SELECT 1 LIMIT 1;", order: 2, body: ["AUTO_INCREMENT, LIMIT."] }
  );
  // dedupe by slug
  const seen = new Set<string>();
  const uniq: Spec[] = [];
  for (const s of base) {
    if (seen.has(s.slug)) continue;
    seen.add(s.slug);
    uniq.push(s);
  }
  return fillTo40("mysql", uniq, (i) => ({
    slug: `mysql-topic-${i}`,
    title: `MySQL Topic ${i}`,
    section: "MySQL Extra",
    summary: `MySQL ek ${i}`,
    keywords: ["mysql"],
    lang: "sql",
    code: `SELECT ${i} AS mysql_n;`,
    seedSql: defaultSqlSeed(),
    body: [`MySQL ek konu ${i}.`],
  }));
}

function buildPg(): Spec[] {
  const base = buildMysql().map((s) => ({
    ...s,
    title: s.title.replace(/MySQL/g, "PostgreSQL"),
    section: s.section.replace(/MySQL/g, "PostgreSQL"),
    keywords: s.keywords.map((k) => (k === "mysql" ? "postgresql" : k)),
    slug: s.slug.startsWith("mysql-") ? s.slug.replace(/^mysql-/, "pg-") : s.slug,
  }));
  const seen = new Set<string>();
  const uniq: Spec[] = [];
  for (const s of base) {
    if (seen.has(s.slug)) continue;
    seen.add(s.slug);
    uniq.push({ ...s, body: s.body.map((b) => b.replace(/MySQL/g, "PostgreSQL")) });
  }
  return fillTo40("postgresql", uniq, (i) => ({
    slug: `pg-topic-${i}`,
    title: `PostgreSQL Topic ${i}`,
    section: "PostgreSQL Extra",
    summary: `PG ek ${i}`,
    keywords: ["postgresql"],
    lang: "sql",
    code: `SELECT ${i} AS pg_n;`,
    seedSql: defaultSqlSeed(),
    body: [`PostgreSQL ek konu ${i}.`],
  }));
}

function buildMongo(): Spec[] {
  const topics: Omit<Spec, "order">[] = [
    { slug: "home", title: "MongoDB Home", section: "Mongo Giriş", summary: "Mongo başlangıç.", keywords: ["mongodb"], lang: "html", code: "<pre>db.users.find()</pre>", body: ["Belge tabanlı NoSQL."] },
    { slug: "intro", title: "MongoDB Intro", section: "Mongo Giriş", summary: "Mongo nedir?", keywords: ["intro"], lang: "html", code: "<pre>{\"ok\":1}</pre>", body: ["Koleksiyon ve belge."] },
    { slug: "vs-sql", title: "MongoDB vs SQL", section: "Mongo Giriş", summary: "Karşılaştırma.", keywords: ["sql"], lang: "html", code: "<pre>table≈collection</pre>", body: ["Normalize vs gömülü."] },
  ];
  const extras = [
    "databases","collections","documents","insert","find","query","projection","operators","update","delete","sort","limit","indexes","aggregation","pipeline","lookup","schema-validation","replication","sharding","transactions","bson","crud","filters","arrays","embedded","references","performance","security","backup","compass","atlas","drivers","nodejs","python","change-streams","capped","ttl","text-search","geo","collation","explain",
  ];
  for (const slug of extras) {
    topics.push({
      slug,
      title: `MongoDB ${slug}`,
      section: "Mongo Temeller",
      summary: `${slug} konusu.`,
      keywords: [slug],
      lang: "html",
      code: `<pre id="o"></pre><script>document.getElementById('o').textContent=JSON.stringify({topic:${JSON.stringify(slug)},hint:'Mongo kavramı'},null,2)</script>`,
      body: [`MongoDB ${slug} kavramına giriş.`, "Gerçek motor bu platformda yok; model odaklı öğrenin."],
    });
  }
  return fillTo40("mongodb", topics, (i) => ({
    slug: `mongo-topic-${i}`,
    title: `MongoDB Topic ${i}`,
    section: "Mongo Extra",
    summary: `Mongo ek ${i}`,
    keywords: ["mongodb"],
    lang: "html",
    code: `<pre>${i}</pre>`,
    body: [`Mongo ek ${i}.`],
  }));
}

function main() {
  const argAll = process.argv.includes("--all");
  const tIdx = process.argv.indexOf("--track");
  const only = tIdx >= 0 ? process.argv[tIdx + 1] : null;
  const tracks = only ? [only] : argAll ? Object.keys(CURRICULA) : Object.keys(CURRICULA);
  const existing = loadAllLessonRecords(true);
  let created = 0;

  for (const track of tracks) {
    const specs = CURRICULA[track];
    if (!specs) {
      console.error("Bilinmeyen track", track);
      process.exit(1);
    }
    for (const spec of specs) {
      const already = existing.some((e) => e.track === track && e.slug === spec.slug);
      if (already) continue;
      const dir = path.join(
        process.cwd(),
        "content",
        "lessons",
        track,
        sectionFolder(spec.section)
      );
      fs.mkdirSync(dir, { recursive: true });
      const file = path.join(dir, `${spec.slug}.mdx`);
      if (fs.existsSync(file)) continue;
      fs.writeFileSync(file, mdxFor(track, spec), "utf8");
      created++;
    }
  }
  console.log(`created ${created} lessons`);
}

main();
