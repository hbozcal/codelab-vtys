import type {
  Exercise,
  FillBlankExercise,
  MultipleChoiceExercise,
  SqlAssertExercise,
} from "./types";

export type GradeResult = {
  correct: boolean;
  score: number;
  message: string;
};

function normalizeBlank(s: string) {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

export function gradeMultipleChoice(
  exercise: MultipleChoiceExercise,
  selectedIndex: number | null
): GradeResult {
  const correct = selectedIndex === exercise.correctIndex;
  return {
    correct,
    score: correct ? 1 : 0,
    message: correct
      ? exercise.explanation ?? "Doğru!"
      : exercise.explanation ?? "Yanlış cevap. Tekrar deneyin.",
  };
}

export function gradeFillBlank(
  exercise: FillBlankExercise,
  answer: string
): GradeResult {
  const norm = normalizeBlank(answer);
  const correct = exercise.answers.some(
    (a) => normalizeBlank(a) === norm
  );
  return {
    correct,
    score: correct ? 1 : 0,
    message: correct
      ? exercise.explanation ?? "Doğru!"
      : exercise.explanation ?? "Beklenen cevapla eşleşmedi.",
  };
}

export function sortRows(rows: Record<string, unknown>[]) {
  const copy = rows.map((r) => ({ ...r }));
  copy.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  return copy;
}

export function rowsEqual(
  actual: Record<string, unknown>[],
  expected: Record<string, string | number | null>[]
): boolean {
  const a = sortRows(actual);
  const e = sortRows(expected as Record<string, unknown>[]);
  if (a.length !== e.length) return false;
  return JSON.stringify(a) === JSON.stringify(e);
}

export function gradeSqlAssert(
  exercise: SqlAssertExercise,
  rows: Record<string, unknown>[],
  sqlText?: string
): GradeResult {
  if (exercise.expectedRows?.length) {
    const correct = rowsEqual(rows, exercise.expectedRows);
    return {
      correct,
      score: correct ? 1 : 0,
      message: correct
        ? exercise.explanation ?? "Sorgu sonucu doğru."
        : exercise.explanation ?? "Satırlar beklenen sonuçla eşleşmiyor.",
    };
  }

  if (exercise.expectedAnswer && sqlText !== undefined) {
    const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
    const correct = norm(sqlText) === norm(exercise.expectedAnswer);
    return {
      correct,
      score: correct ? 1 : 0,
      message: correct
        ? exercise.explanation ?? "SQL doğru."
        : exercise.explanation ?? "SQL beklenen ifadeyle eşleşmiyor.",
    };
  }

  return {
    correct: false,
    score: 0,
    message: "Bu alıştırma için beklenen cevap tanımlı değil.",
  };
}

export function gradeExercise(
  exercise: Exercise,
  payload:
    | { kind: "multiple-choice"; selectedIndex: number | null }
    | { kind: "fill-blank"; answer: string }
    | { kind: "sql-assert"; rows: Record<string, unknown>[]; sqlText: string }
): GradeResult {
  switch (exercise.type) {
    case "multiple-choice":
      return gradeMultipleChoice(
        exercise,
        payload.kind === "multiple-choice" ? payload.selectedIndex : null
      );
    case "fill-blank":
      return gradeFillBlank(
        exercise,
        payload.kind === "fill-blank" ? payload.answer : ""
      );
    case "sql-assert":
      return gradeSqlAssert(
        exercise,
        payload.kind === "sql-assert" ? payload.rows : [],
        payload.kind === "sql-assert" ? payload.sqlText : ""
      );
    default:
      return { correct: false, score: 0, message: "Bilinmeyen alıştırma tipi." };
  }
}