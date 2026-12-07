/** Tracks with certificate exams (offline list only; questions load from API). */
export const EXAM_TRACKS = ['html', 'css', 'javascript', 'sql'] as const;

export type ExamOption = { id: string; text: string };

export type PublicExamQuestion = {
  id: string;
  prompt: string;
  options: ExamOption[];
};

export type PublicTrackExam = {
  title: string;
  passPercent: number;
  track: string;
  questions: PublicExamQuestion[];
};

export function listExamTracks(): string[] {
  return [...EXAM_TRACKS];
}