import catalogData from '@/assets/catalog.json';

export type TrackMeta = {
  id: string;
  label: string;
  title: string;
  description: string;
};

export type LessonTryIt = {
  lang: 'html' | 'css' | 'javascript' | 'sql';
  code: string;
  seedSql?: string;
};

export type LessonRecord = {
  track: string;
  slug: string;
  title: string;
  summary?: string;
  section?: string;
  bodyText?: string;
  tryIt?: LessonTryIt;
};

type CatalogFile = {
  tracks: TrackMeta[];
  lessons: LessonRecord[];
};

const catalog = catalogData as CatalogFile;

export function getTracks(): TrackMeta[] {
  return catalog.tracks;
}

export function getTrack(trackId: string): TrackMeta | undefined {
  return catalog.tracks.find((t) => t.id === trackId);
}

export function getLessonsForTrack(trackId: string): LessonRecord[] {
  return catalog.lessons.filter((l) => l.track === trackId);
}

export function getLesson(track: string, slug: string): LessonRecord | undefined {
  return catalog.lessons.find((l) => l.track === track && l.slug === slug);
}

export function lessonNeighbors(track: string, slug: string) {
  const lessons = getLessonsForTrack(track);
  const idx = lessons.findIndex((l) => l.slug === slug);
  return {
    prev: idx > 0 ? lessons[idx - 1] : undefined,
    next: idx >= 0 && idx < lessons.length - 1 ? lessons[idx + 1] : undefined,
    index: idx,
    total: lessons.length,
  };
}

export function groupedSections(trackId: string) {
  const lessons = getLessonsForTrack(trackId);
  const map = new Map<string, LessonRecord[]>();
  for (const lesson of lessons) {
    const key = lesson.section ?? 'Lessons';
    const arr = map.get(key) ?? [];
    arr.push(lesson);
    map.set(key, arr);
  }
  return [...map.entries()];
}