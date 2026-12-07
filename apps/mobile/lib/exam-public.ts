import type { PublicExamQuestion, PublicTrackExam } from '@/lib/exams';

export type ExamQuestionWithKey = PublicExamQuestion & { correct?: string };
export type TrackExamWithKeys = Omit<PublicTrackExam, 'questions'> & {
  questions: ExamQuestionWithKey[];
};

/** Client-safe exam payload (no answer keys). For local JSON fallbacks only. */
export function stripExamForClient(exam: TrackExamWithKeys): PublicTrackExam {
  return {
    ...exam,
    questions: exam.questions.map(({ correct: _c, ...q }) => q),
  };
}

export function examHasExposedAnswers(exam: TrackExamWithKeys): boolean {
  return exam.questions.some((q) => Boolean(q.correct));
}