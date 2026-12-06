import type { ProgressRow } from "@/lib/db/lesson-progress-store";

type LessonRef = { track: string; slug: string; title: string; order: number };

export type ContinueSuggestion = {
  track: string;
  slug: string;
  title: string;
  href: string;
};

export function suggestContinue(
  progress: ProgressRow[],
  lessons: LessonRef[]
): ContinueSuggestion | null {
  if (lessons.length === 0) return null;

  const byTrack = new Map<string, LessonRef[]>();
  for (const l of lessons) {
    const list = byTrack.get(l.track) ?? [];
    list.push(l);
    byTrack.set(l.track, list);
  }
  for (const list of byTrack.values()) {
    list.sort((a, b) => a.order - b.order);
  }

  const completed = new Set(
    progress
      .filter((p) => p.completedAt)
      .map((p) => `${p.track}:${p.slug}`)
  );

  const recent = progress.find((p) => p.completedAt) ?? progress[0];
  const trackOrder = recent
    ? [recent.track, ...[...byTrack.keys()].filter((t) => t !== recent.track)]
    : [...byTrack.keys()];

  for (const track of trackOrder) {
    const list = byTrack.get(track);
    if (!list?.length) continue;

    if (recent?.completedAt && recent.track === track) {
      const idx = list.findIndex((l) => l.slug === recent.slug);
      if (idx >= 0 && idx < list.length - 1) {
        const next = list[idx + 1]!;
        return {
          track: next.track,
          slug: next.slug,
          title: next.title,
          href: `/tutorials/${next.track}/${next.slug}`,
        };
      }
    }

    const firstOpen = list.find((l) => !completed.has(`${l.track}:${l.slug}`));
    if (firstOpen) {
      return {
        track: firstOpen.track,
        slug: firstOpen.slug,
        title: firstOpen.title,
        href: `/tutorials/${firstOpen.track}/${firstOpen.slug}`,
      };
    }
  }

  const fallback = lessons.sort((a, b) => a.order - b.order)[0]!;
  return {
    track: fallback.track,
    slug: fallback.slug,
    title: fallback.title,
    href: `/tutorials/${fallback.track}/${fallback.slug}`,
  };
}