import type { PublicTrackExam } from "@codelab/content-utils";
import type { TrackExam } from "./types";

/** Strip server-only answer keys before sending exam data to clients. */
export function toPublicExam(exam: TrackExam): PublicTrackExam {
  return {
    track: exam.track,
    title: exam.title,
    passPercent: exam.passPercent,
    questions: exam.questions.map(({ id, prompt, options }) => ({
      id,
      prompt,
      options,
    })),
  };
}
