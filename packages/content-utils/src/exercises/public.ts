import type {
  Exercise,
  FillBlankExercise,
  MultipleChoiceExercise,
  SqlAssertExercise,
} from "./types";

export type PublicMultipleChoiceExercise = Omit<
  MultipleChoiceExercise,
  "correctIndex"
>;

export type PublicFillBlankExercise = Omit<FillBlankExercise, "answers">;

export type PublicSqlAssertExercise = Omit<
  SqlAssertExercise,
  "expectedRows" | "expectedAnswer"
>;

/** Client-safe exercise (no grading secrets). */
export type PublicExercise =
  | PublicMultipleChoiceExercise
  | PublicFillBlankExercise
  | PublicSqlAssertExercise;

export function toPublicExercise(exercise: Exercise): PublicExercise {
  switch (exercise.type) {
    case "multiple-choice": {
      const { correctIndex: _c, ...rest } = exercise;
      return rest;
    }
    case "fill-blank": {
      const { answers: _a, ...rest } = exercise;
      return rest;
    }
    case "sql-assert": {
      const { expectedRows: _r, expectedAnswer: _e, ...rest } = exercise;
      return rest;
    }
  }
}

export function exerciseHasGradingSecrets(exercise: Exercise): boolean {
  if (exercise.type === "multiple-choice") return true;
  if (exercise.type === "fill-blank") return exercise.answers.length > 0;
  if (exercise.type === "sql-assert") {
    return (
      (exercise.expectedRows?.length ?? 0) > 0 ||
      Boolean(exercise.expectedAnswer?.trim())
    );
  }
  return false;
}

/** True if serialized exercise list may contain answer keys. */
export function exercisesJsonMayContainSecrets(raw: string): boolean {
  return (
    /"correctIndex"\s*:/.test(raw) ||
    /"expectedRows"\s*:/.test(raw) ||
    /"expectedAnswer"\s*:/.test(raw) ||
    /"answers"\s*:\s*\[/.test(raw)
  );
}