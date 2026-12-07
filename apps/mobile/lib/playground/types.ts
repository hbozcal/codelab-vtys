export type PlaygroundTabLanguage = 'html' | 'css' | 'javascript';

export type PlaygroundSources = {
  html: string;
  css: string;
  js: string;
};

export type StoredSnippet = {
  id: string;
  title?: string;
  html: string;
  css: string;
  js: string;
  readOnly?: boolean;
  createdAt: string;
};

export type SnippetSaveResponse = {
  id: string;
  url: string;
  createdAt: string;
};

export type ConsoleLevel = 'log' | 'warn' | 'error';

export type ConsoleEntry = {
  id: string;
  level: ConsoleLevel;
  message: string;
};