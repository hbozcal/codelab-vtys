export const EXAM_TRACKS = ["html", "css", "javascript", "sql"] as const;
export type ExamTrackId = (typeof EXAM_TRACKS)[number];

export type ExamOption = {
  id: string;
  text: string;
};

export type PublicExamQuestion = {
  id: string;
  prompt: string;
  options: ExamOption[];
};

/** Client-safe exam payload (no answer key). */
export type PublicTrackExam = {
  track: string;
  title: string;
  passPercent: number;
  questions: PublicExamQuestion[];
};