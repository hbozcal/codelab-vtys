export type TrackId = "html" | "css" | "javascript" | "sql";

export type LessonLang = "html" | "css" | "javascript" | "sql";

export interface TryItConfig {
  lang: LessonLang;
  code: string;
  seedSql?: string;
}

export interface Lesson {
  track: TrackId;
  slug: string;
  title: string;
  order: number;
  summary: string;
  body: string[];
  example?: { title: string; code: string; lang: LessonLang };
  tryIt?: TryItConfig;
}

export interface TrackMeta {
  id: TrackId;
  label: string;
  title: string;
  description: string;
  accent: string;
}
