import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import { EXAM_TRACKS, type ExamTrackId } from "@codelab/content-utils";
import type { TrackExam } from "./types";

const contentRoot = path.join(process.cwd(), "content", "exams");

export function isExamTrack(track: string): track is ExamTrackId {
  return (EXAM_TRACKS as readonly string[]).includes(track);
}

export function loadTrackExam(track: string): TrackExam | null {
  if (!isExamTrack(track)) return null;
  const filePath = path.join(contentRoot, `${track}.yml`);
  if (!existsSync(filePath)) return null;
  const raw = readFileSync(filePath, "utf8");
  const parsed = parseYaml(raw) as TrackExam;
  if (!parsed?.questions?.length) return null;
  return {
    ...parsed,
    track,
    passPercent: parsed.passPercent ?? 80,
  };
}

export function listExamTracks(): ExamTrackId[] {
  return EXAM_TRACKS.filter((t) => loadTrackExam(t) !== null);
}