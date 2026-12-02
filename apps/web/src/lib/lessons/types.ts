export type TrackId =
  | "html"
  | "css"
  | "javascript"
  | "sql"
  | "mysql"
  | "postgresql"
  | "mongodb";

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
  /** Sidebar bölüm grubu (ör. HTML Basic) */
  section?: string;
  /** Global arama anahtar kelimeleri */
  keywords?: string[];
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

export interface LessonSectionGroup {
  section: string;
  lessons: Lesson[];
}
