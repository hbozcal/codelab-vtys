export type ExerciseType = "multiple-choice" | "fill-blank" | "sql-assert";

export type BaseExercise = {
  id: string;
  title: string;
  track: string;
  type: ExerciseType;
  summary?: string;
};

export type MultipleChoiceExercise = BaseExercise & {
  type: "multiple-choice";
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
};

export type FillBlankExercise = BaseExercise & {
  type: "fill-blank";
  prompt: string;
  answers: string[];
  explanation?: string;
};

export type SqlAssertExercise = BaseExercise & {
  type: "sql-assert";
  setupSql: string;
  prompt: string;
  starterSql?: string;
  expectedRows?: Record<string, string | number | null>[];
  expectedAnswer?: string;
  explanation?: string;
};

export type Exercise =
  | MultipleChoiceExercise
  | FillBlankExercise
  | SqlAssertExercise;