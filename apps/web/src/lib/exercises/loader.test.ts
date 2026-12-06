import { describe, expect, it } from "vitest";
import { getExercise, loadAllExercises } from "./loader";

describe("loadAllExercises", () => {
  it("en az altı alıştırma yükler", () => {
    const all = loadAllExercises(true);
    expect(all.length).toBeGreaterThanOrEqual(6);
    const types = new Set(all.map((e) => e.type));
    expect(types.has("multiple-choice")).toBe(true);
    expect(types.has("fill-blank")).toBe(true);
    expect(types.has("sql-assert")).toBe(true);
  });

  it("id ile erişim", () => {
    expect(getExercise("html-mcq-heading")?.title).toMatch(/başlık/i);
  });
});