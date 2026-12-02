/**
 * Build-time içerik doğrulama + katalog üretimi.
 * npm run content:validate
 */
import { loadAllLessonRecords } from "../src/lib/lessons/load-content";

const records = loadAllLessonRecords(true);
const errors: string[] = [];

const byTrack = new Map<string, typeof records>();
for (const r of records) {
  const list = byTrack.get(r.track) ?? [];
  list.push(r);
  byTrack.set(r.track, list);
}

for (const [track, list] of byTrack) {
  const orders = new Map<number, string>();
  const slugs = new Set<string>();
  for (const r of list) {
    if (slugs.has(r.slug)) errors.push(`[${track}] yinelenen slug: ${r.slug}`);
    slugs.add(r.slug);
    if (orders.has(r.order)) {
      errors.push(
        `[${track}] sıra çakışması order=${r.order}: ${orders.get(r.order)} ↔ ${r.slug}`
      );
    }
    orders.set(r.order, r.slug);

    for (const rel of r.related ?? []) {
      if (!list.some((x) => x.slug === rel)) {
        errors.push(`[${track}/${r.slug}] related bulunamadı: ${rel}`);
      }
    }

    const linkRe = /\]\((\/tutorials\/[a-z0-9-]+\/[a-z0-9-]+)\)/g;
    let m: RegExpExecArray | null;
    while ((m = linkRe.exec(r.rawContent))) {
      const href = m[1];
      const parts = href.split("/");
      const t = parts[2];
      const s = parts[3];
      const exists = records.some((x) => x.track === t && x.slug === s);
      if (!exists) errors.push(`[${track}/${r.slug}] kırık link: ${href}`);
    }

    // MDX prose'da çıplak { } ifadeleri acorn hatasına yol açar (kod çitleri hariç)
    const prose = r.rawContent
      .replace(/```[\s\S]*?```/g, "")
      .replace(/`[^`]*`/g, "")
      .replace(/<[A-Za-z][\s\S]*?\/>/g, "")
      .replace(/<\/?[A-Za-z][^>]*>/g, "");
    if (/\{[^}]*\}/.test(prose)) {
      errors.push(
        `[${track}/${r.slug}] MDX: prose içinde kaçışsız { } — satır içi kod (\`...\`) veya \\{ \\} kullanın`
      );
    }
  }
}

if (errors.length) {
  console.error("content:validate FAILED\n" + errors.map((e) => `- ${e}`).join("\n"));
  process.exit(1);
}

console.log(`content:validate OK (${records.length} ders)`);

const { generateCatalog } = require("./generate-catalog") as typeof import("./generate-catalog");
generateCatalog();
