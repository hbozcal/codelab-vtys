import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { lessonFrontmatterSchema, type LessonFrontmatter } from "./frontmatter";
import type { Lesson, LessonSectionGroup, TrackId } from "./types";
import { tracks } from "./tracks";

const CONTENT_ROOT = path.join(process.cwd(), "content", "lessons");

export type LessonRecord = LessonFrontmatter & {
  /** relative path from content/lessons */
  filePath: string;
  rawContent: string;
};

let cache: LessonRecord[] | null = null;

function walkMdx(dir: string, acc: string[] = []): string[] {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkMdx(full, acc);
    else if (entry.name.endsWith(".mdx")) acc.push(full);
  }
  return acc;
}

export function loadAllLessonRecords(force = false): LessonRecord[] {
  if (cache && !force) return cache;
  const files = walkMdx(CONTENT_ROOT);
  const records: LessonRecord[] = [];

  for (const file of files) {
    const raw = fs.readFileSync(file, "utf8");
    const { data, content } = matter(raw);
    const parsed = lessonFrontmatterSchema.safeParse(data);
    if (!parsed.success) {
      throw new Error(
        `Geçersiz frontmatter: ${file}\n${parsed.error.issues.map((i) => i.message).join("; ")}`
      );
    }
    const fm = parsed.data;
    const rel = path.relative(CONTENT_ROOT, file).replace(/\\/g, "/");
    // Dosya yolu ile frontmatter tutarlılığı
    if (!rel.startsWith(`${fm.track}/`) || !rel.endsWith(`/${fm.slug}.mdx`)) {
      throw new Error(
        `Dosya yolu uyuşmazlığı: ${rel} ↔ track=${fm.track} slug=${fm.slug}`
      );
    }
    records.push({ ...fm, filePath: rel, rawContent: content });
  }

  cache = records.sort((a, b) =>
    a.track === b.track ? a.order - b.order : a.track.localeCompare(b.track)
  );
  return cache;
}

export function toLesson(record: LessonRecord): Lesson {
  return {
    track: record.track,
    slug: record.slug,
    title: record.title,
    order: record.order,
    summary: record.summary,
    section: record.section,
    keywords: record.keywords,
    body: [], // MDX gövdesi ayrı render edilir
    example: record.example,
    tryIt: record.tryIt,
  };
}

export function getTrack(id: string) {
  return tracks.find((t) => t.id === id);
}

export function getLessons(track: string): Lesson[] {
  return loadAllLessonRecords()
    .filter((r) => r.track === track)
    .map(toLesson);
}

export function getLesson(track: string, slug: string): Lesson | undefined {
  const r = loadAllLessonRecords().find((x) => x.track === track && x.slug === slug);
  return r ? toLesson(r) : undefined;
}

export function getLessonRecord(track: string, slug: string): LessonRecord | undefined {
  return loadAllLessonRecords().find((x) => x.track === track && x.slug === slug);
}

export function getAdjacent(track: string, slug: string) {
  const list = getLessons(track);
  const idx = list.findIndex((l) => l.slug === slug);
  return {
    prev: idx > 0 ? list[idx - 1] : undefined,
    next: idx >= 0 && idx < list.length - 1 ? list[idx + 1] : undefined,
  };
}

export function getLessonGroups(track: string): LessonSectionGroup[] {
  const list = getLessons(track);
  const order: string[] = [];
  const map = new Map<string, Lesson[]>();
  for (const lesson of list) {
    const section = lesson.section ?? "Genel";
    if (!map.has(section)) {
      map.set(section, []);
      order.push(section);
    }
    map.get(section)!.push(lesson);
  }
  return order.map((section) => ({ section, lessons: map.get(section)! }));
}

export function allLessonParams() {
  return loadAllLessonRecords().map((r) => ({ track: r.track, slug: r.slug }));
}

export { tracks };
export type { TrackId };
