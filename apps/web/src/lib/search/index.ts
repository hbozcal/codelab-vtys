import { lessons } from "@/lib/lessons/data";
import { tracks } from "@/lib/lessons/data";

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

/** İstemci/sunucu ortak arama — ders başlıkları + özet + keywords */
export function searchCatalog(query: string, limit = 12): SearchHit[] {
  const q = normalize(query.trim());
  if (q.length < 1) return [];

  const hits: SearchHit[] = [];

  for (const t of tracks) {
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

  for (const l of lessons) {
    const kw = (l.keywords ?? []).join(" ");
    const hay = normalize(`${l.title} ${l.summary} ${kw} ${l.body.join(" ")}`);
    if (!hay.includes(q)) continue;
    let score = 1;
    if (normalize(l.title).includes(q)) score += 8;
    if ((l.keywords ?? []).some((k) => normalize(k).includes(q))) score += 12;
    hits.push({
      type: "lesson",
      title: l.title,
      href: `/tutorials/${l.track}/${l.slug}`,
      subtitle: `${l.track.toUpperCase()} · ${l.section ?? "Genel"}`,
      score,
    });
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
