import type { TrackExam } from "./types";

export function scoreExam(
  exam: TrackExam,
  answers: Record<string, string>
): number {
  if (exam.questions.length === 0) return 0;
  let correct = 0;
  for (const q of exam.questions) {
    if (answers[q.id] === q.correct) correct += 1;
  }
  return Math.round((correct / exam.questions.length) * 100);
}