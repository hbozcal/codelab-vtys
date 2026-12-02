import { describe, expect, it } from "vitest";
import { searchCatalog } from "./index";

describe("searchCatalog", () => {
  it("flex sorgusu ilgili CSS dersini döndürür", () => {
    const hits = searchCatalog("flex");
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.some((h) => /box model|css/i.test(h.title + (h.subtitle ?? "")))).toBe(
      true
    );
  });

  it("join sorgusu SQL JOIN dersini döndürür", () => {
    const hits = searchCatalog("join");
    expect(hits.some((h) => /join/i.test(h.title))).toBe(true);
  });
});
