import catalogJson from "@/lib/lessons/generated-catalog.json";

type CatalogTrack = {
  id: string;
  label: string;
  title: string;
  description: string;
};

type CatalogLesson = {
  track: string;
  slug: string;
  title: string;
  summary: string;
  section: string;
  keywords?: string[];
  tags?: string[];
  bodyText: string;
};

type GeneratedCatalog = {
  tracks: CatalogTrack[];
  lessons: CatalogLesson[];
};

const catalog = catalogJson as GeneratedCatalog;

export type SearchHit = {
  type: "lesson" | "track";
  title: string;
  href: string;
  subtitle?: string;
  score: number;
};

function normalize(s: string) {
  return s
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

/** İstemci/sunucu ortak arama — generated-catalog.json (fs yok) */
export function searchCatalog(query: string, limit = 12): SearchHit[] {
  const q = normalize(query.trim());
  if (q.length < 1) return [];

  const hits: SearchHit[] = [];

  for (const t of catalog.tracks) {
    const hay = normalize(`${t.label} ${t.title} ${t.description}`);
    if (hay.includes(q)) {
      hits.push({
        type: "track",
        title: t.title,
        href: `/tutorials/${t.id}`,
        subtitle: t.label,
        score: hay.startsWith(q) ? 10 : 5,
      });
    }
  }

  for (const l of catalog.lessons) {
    const keywords = l.keywords ?? [];
    const hay = normalize(
      `${l.title} ${l.summary} ${keywords.join(" ")} ${l.section} ${l.bodyText} ${(l.tags ?? []).join(" ")}`
    );
    if (!hay.includes(q)) continue;
    let score = 1;
    if (normalize(l.title).includes(q)) score += 8;
    if (keywords.some((k: string) => normalize(k).includes(q))) score += 12;
    hits.push({
      type: "lesson",
      title: l.title,
      href: `/tutorials/${l.track}/${l.slug}`,
      subtitle: `${l.track.toUpperCase()} · ${l.section}`,
      score,
    });
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
