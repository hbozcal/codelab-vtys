export type TrackId =
  | "html"
  | "css"
  | "javascript"
  | "sql"
  | "mysql"
  | "postgresql"
  | "mongodb";

export const TRACK_IDS = [
  "html",
  "css",
  "javascript",
  "sql",
  "mysql",
  "postgresql",
  "mongodb",
] as const satisfies readonly TrackId[];

export function isTrackId(value: string): value is TrackId {
  return (TRACK_IDS as readonly string[]).includes(value);
}