import type { PublicExamQuestion, PublicTrackExam } from "@codelab/content-utils";

export type {
  ExamOption,
  PublicExamQuestion,
  PublicTrackExam,
  EXAM_TRACKS,
  ExamTrackId,
} from "@codelab/content-utils";

/** Server-side question including the correct option id. */
export type ExamQuestion = PublicExamQuestion & {
  correct: string;
};

/** Full exam for grading on the server only. */
export type TrackExam = Omit<PublicTrackExam, "questions"> & {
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