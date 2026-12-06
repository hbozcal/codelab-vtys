import { describe, expect, it } from "vitest";
import { suggestContinue } from "./suggest-continue";

const lessons = [
  { track: "html", slug: "home", title: "Home", order: 1 },
  { track: "html", slug: "intro", title: "Intro", order: 2 },
];

describe("suggestContinue", () => {
  it("tamamlanan dersten sonra sıradakini önerir", () => {
    const s = suggestContinue(
      [
        {
          track: "html",
          slug: "home",
          completedAt: new Date(),
          updatedAt: new Date(),
        },
      ],
      lessons
    );
    expect(s?.slug).toBe("intro");
  });
});