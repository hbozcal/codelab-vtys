/**
 * İstemci araması için fs'siz JSON indeks üretir.
 */
import fs from "node:fs";
import path from "node:path";
import { loadAllLessonRecords, tracks } from "../src/lib/lessons/load-content";

export function generateCatalog() {
  const records = loadAllLessonRecords(true);
  const out = {
    tracks: tracks.map((t) => ({
      id: t.id,
      label: t.label,
      title: t.title,
      description: t.description,
    })),
    lessons: records.map((r) => ({
      track: r.track,
      slug: r.slug,
      title: r.title,
      summary: r.summary,
      section: r.section,
      keywords: r.keywords,
      tags: r.tags,
      bodyText: r.rawContent.replace(/<[^>]+>/g, " ").slice(0, 2000),
      ...(r.tryIt
        ? {
            tryIt: {
              lang: r.tryIt.lang,
              code: r.tryIt.code,
              ...(r.tryIt.seedSql ? { seedSql: r.tryIt.seedSql } : {}),
            },
          }
        : {}),
    })),
  };

  const dest = path.join(
    process.cwd(),
    "src",
    "lib",
    "lessons",
    "generated-catalog.json"
  );
  fs.writeFileSync(dest, JSON.stringify(out, null, 2), "utf8");
  console.log(`generated-catalog.json (${out.lessons.length} ders)`);
  return out;
}

if (require.main === module) {
  generateCatalog();
}
