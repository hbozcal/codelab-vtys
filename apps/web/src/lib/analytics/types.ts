export type AnalyticsEvent =
  | { name: "page_view"; path: string }
  | { name: "lesson_open"; track: string; slug: string }
  | { name: "code_run"; lang: string; engine?: string; success: boolean }
  | { name: "db_lab_generate"; tableName: string; numericCount: number; textCount: number }
  | { name: "rate_limited"; route: string; key: string };

export interface AnalyticsAdapter {
  track(event: AnalyticsEvent): void | Promise<void>;
}
