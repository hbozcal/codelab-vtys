import { describe, expect, it } from "vitest";
import {
  exercisesJsonMayContainSecrets,
  toPublicExercise,
} from "@codelab/content-utils";
import { gradeExerciseSubmission } from "./grade-submission";
import { loadAllExercises } from "./loader";

describe("toPublicExercise", () => {
  it("strips grading secrets from all exercise types", () => {
    for (const ex of loadAllExercises(true)) {
      const pub = toPublicExercise(ex);
      const raw = JSON.stringify(pub);
      expect(raw).not.toMatch(/"correctIndex"/);
      expect(raw).not.toMatch(/"expectedRows"/);
      expect(raw).not.toMatch(/"expectedAnswer"/);
      expect(raw).not.toMatch(/"answers"\s*:\s*\[/);
    }
  });

  it("detects leaked keys in JSON", () => {
    const pub = toPublicExercise(loadAllExercises(true)[0]!);
    expect(exercisesJsonMayContainSecrets(JSON.stringify(pub))).toBe(false);
    expect(
      exercisesJsonMayContainSecrets(
        JSON.stringify({ ...pub, correctIndex: 0 })
      )
    ).toBe(true);
  });
});

describe("gradeExerciseSubmission", () => {
  it("grades multiple choice", () => {
    const mcq = loadAllExercises(true).find((e) => e.type === "multiple-choice");
    expect(mcq?.type).toBe("multiple-choice");
    if (mcq?.type !== "multiple-choice") return;
    const wrong =
      mcq.correctIndex === 0 ? 1 : 0;
    const ok = gradeExerciseSubmission(mcq, { selectedIndex: mcq.correctIndex });
    const bad = gradeExerciseSubmission(mcq, { selectedIndex: wrong });
    expect(ok.correct).toBe(true);
    expect(bad.correct).toBe(false);
  });
});