export type PlaygroundTabLanguage = "html" | "css" | "javascript";

export type PlaygroundFileLanguage =
  | PlaygroundTabLanguage
  | "plaintext"
  | "json"
  | "sql";

/** Çok dosyalı Spaces için hazır model; UI şimdilik HTML/CSS/JS sekmeleri kullanır. */
export interface PlaygroundFile {
  path: string;
  content: string;
  language: PlaygroundFileLanguage;
}

export interface PlaygroundProject {
  title?: string;
  files: PlaygroundFile[];
}

export interface PlaygroundSources {
  html: string;
  css: string;
  js: string;
}

export type StoredSnippet = {
  id: string;
  title?: string;
  html: string;
  css: string;
  js: string;
  readOnly?: boolean;
  createdAt: string;
};

export type ConsoleLevel = "log" | "warn" | "error";

export type ConsoleEntry = {
  id: string;
  level: ConsoleLevel;
  message: string;
  at: string;
  line?: number;
  column?: number;
  stack?: string;
};

export type PlaygroundIssue = {
  id: string;
  severity: "error" | "warning";
  message: string;
  tab?: PlaygroundTabLanguage;
  line?: number;
  column?: number;
};