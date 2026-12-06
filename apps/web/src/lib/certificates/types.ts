export type ExamOption = {
  id: string;
  text: string;
};

export type ExamQuestion = {
  id: string;
  prompt: string;
  options: ExamOption[];
  correct: string;
};

export type TrackExam = {
  track: string;
  title: string;
  passPercent: number;
  questions: ExamQuestion[];
};

export type StoredCertificate = {
  id: string;
  code: string;
  track: string;
  displayName: string;
  score: number;
  createdAt: string;
};

export const CERTIFICATE_PASS_PERCENT = 80;

export const EXAM_TRACKS = ["html", "css", "javascript", "sql"] as const;
export type ExamTrackId = (typeof EXAM_TRACKS)[number];