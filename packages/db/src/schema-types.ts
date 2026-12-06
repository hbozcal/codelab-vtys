/** JSON column shapes shared with Drizzle schema (kept local to avoid app coupling). */

export type SchemaColumn = {
  name: string;
  type: string;
  pk?: boolean;
  fk?: { table: string; column: string };
};

export type SchemaTable = {
  name: string;
  columns: SchemaColumn[];
};

export type PlaygroundFileLanguage =
  | "html"
  | "css"
  | "javascript"
  | "plaintext"
  | "json"
  | "sql";

export interface PlaygroundFile {
  path: string;
  content: string;
  language: PlaygroundFileLanguage;
}