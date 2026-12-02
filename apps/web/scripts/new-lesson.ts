/**
 * Yeni ders iskeleti üretir.
 * npm run new:lesson -- --track sql --slug window-functions --section "SQL Sorgular" --title "SQL Window Functions"
 */
import fs from "node:fs";
import path from "node:path";

function arg(name: string, fallback?: string) {
  const i = process.argv.indexOf(`--${name}`);
  if (i >= 0 && process.argv[i + 1]) return process.argv[i + 1];
  return fallback;
}

const track = arg("track");
const slug = arg("slug");
const title = arg("title", slug) ?? slug;
const section = arg("section", "Genel") ?? "Genel";
const order = Number(arg("order", "99"));

if (!track || !slug || !title) {
  console.error(
    'Kullanım: npm run new:lesson -- --track html --slug forms --title "HTML Forms" --section "HTML Forms" --order 10'
  );
  process.exit(1);
}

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

const dir = path.join(
  process.cwd(),
  "content",
  "lessons",
  track,
  sectionFolder(section)
);
fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, `${slug}.mdx`);
if (fs.existsSync(file)) {
  console.error("Dosya zaten var:", file);
  process.exit(1);
}

const body = `---
title: ${JSON.stringify(title)}
track: ${track}
slug: ${slug}
order: ${order}
section: ${JSON.stringify(section)}
summary: "${title} özeti."
duration: 8
tags: ["${track}"]
keywords: ["${slug.replace(/-/g, " ")}"]
related: []
quiz: null
exercise: null
---

## Giriş

${title} konusuna hoş geldiniz.

<GreenBox title="Bu derste">

Kısa hedeflerinizi buraya yazın.

</GreenBox>

## Anlatım

Anlatım paragrafları…

## Örnek

\`\`\`${track === "sql" ? "sql" : "html"}
// örnek kod
\`\`\`

## How to

<Warning title="Yaygın hata">

Dikkat edilecek nokta.

</Warning>

## Özet

- Madde 1

<Quiz />

<Exercise />
`;

fs.writeFileSync(file, body, "utf8");
console.log("Created", path.relative(process.cwd(), file));
console.log("URL: /tutorials/" + track + "/" + slug);
