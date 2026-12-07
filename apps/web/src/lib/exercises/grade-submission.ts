import {
  gradeExercise,
  type Exercise,
  type GradeResult,
} from "@codelab/content-utils";

export type ExerciseGradeInput = {
  selectedIndex?: number;
  answer?: string;
  sql?: string;
  resultRows?: Record<string, unknown>[];
};

export function gradeExerciseSubmission(
  exercise: Exercise,
  input: ExerciseGradeInput,
  opts?: { rowsFromServer?: Record<string, unknown>[] }
): GradeResult {
  switch (exercise.type) {
    case "multiple-choice": {
      if (input.selectedIndex === undefined) {
        return {
          correct: false,
          score: 0,
          message: "Bir seçenek işaretleyin.",
        };
      }
      return gradeExercise(exercise, {
        kind: "multiple-choice",
        selectedIndex: input.selectedIndex,
      });
    }
    case "fill-blank": {
      if (input.answer === undefined) {
        return {
          correct: false,
          score: 0,
          message: "Cevabınızı yazın.",
        };
      }
      return gradeExercise(exercise, {
        kind: "fill-blank",
        answer: input.answer,
      });
    }
    case "sql-assert": {
      const rows =
        input.resultRows ??
        opts?.rowsFromServer ??
        [];
      const sqlText = input.sql ?? "";
      if (
        exercise.expectedRows?.length &&
        rows.length === 0 &&
        !opts?.rowsFromServer
      ) {
        return {
          correct: false,
          score: 0,
          message: "Önce sorguyu çalıştırın veya sonuç satırlarını gönderin.",
        };
      }
      return gradeExercise(exercise, {
        kind: "sql-assert",
        rows,
        sqlText,
      });
    }
    default:
      return { correct: false, score: 0, message: "Bilinmeyen alıştırma tipi." };
  }
}