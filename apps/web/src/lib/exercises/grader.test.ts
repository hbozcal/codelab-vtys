import { describe, expect, it } from "vitest";
import {
  gradeExercise,
  gradeFillBlank,
  gradeMultipleChoice,
  gradeSqlAssert,
  rowsEqual,
} from "./grader";
import type {
  FillBlankExercise,
  MultipleChoiceExercise,
  SqlAssertExercise,
} from "./types";

const mcq: MultipleChoiceExercise = {
  id: "t",
  title: "t",
  track: "html",
  type: "multiple-choice",
  question: "q",
  options: ["a", "b"],
  correctIndex: 1,
};

const fill: FillBlankExercise = {
  id: "f",
  title: "f",
  track: "html",
  type: "fill-blank",
  prompt: "p",
  answers: ["div", "DIV"],
};

const sql: SqlAssertExercise = {
  id: "s",
  title: "s",
  track: "sql",
  type: "sql-assert",
  setupSql: "CREATE TABLE t(id INT);",
  prompt: "p",
  expectedRows: [{ id: 1 }, { id: 2 }],
};

describe("gradeMultipleChoice", () => {
  it("doğru seçeneği kabul eder", () => {
    expect(gradeMultipleChoice(mcq, 1).correct).toBe(true);
    expect(gradeMultipleChoice(mcq, 0).correct).toBe(false);
  });
});

describe("gradeFillBlank", () => {
  it("büyük/küçük harfi yok sayar", () => {
    expect(gradeFillBlank(fill, "  div ").correct).toBe(true);
  });
});

describe("rowsEqual", () => {
  it("satır sırasını önemsemez", () => {
    expect(
      rowsEqual(
        [{ id: 2 }, { id: 1 }],
        [
          { id: 1 },
          { id: 2 },
        ]
      )
    ).toBe(true);
  });
});

describe("gradeSqlAssert", () => {
  it("beklenen satırları karşılaştırır", () => {
    const r = gradeSqlAssert(sql, [{ id: 2 }, { id: 1 }]);
    expect(r.correct).toBe(true);
  });
});

describe("gradeExercise", () => {
  it("discriminated payload ile çalışır", () => {
    const r = gradeExercise(mcq, {
      kind: "multiple-choice",
      selectedIndex: 1,
    });
    expect(r.score).toBe(1);
  });
});