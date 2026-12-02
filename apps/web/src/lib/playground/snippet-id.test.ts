import { describe, expect, it } from "vitest";
import { isValidSnippetId, normalizeSnippetId } from "./snippet-id";

describe("snippet id", () => {
  it("geçerli formatları kabul eder", () => {
    expect(isValidSnippetId("abc123")).toBe(true);
    expect(isValidSnippetId("Code_Lab-9")).toBe(true);
  });

  it("kısa veya geçersiz karakterleri reddeder", () => {
    expect(isValidSnippetId("ab12")).toBe(false);
    expect(isValidSnippetId("id with space")).toBe(false);
    expect(normalizeSnippetId("  okid12  ")).toBe("okid12");
    expect(normalizeSnippetId("bad")).toBeNull();
  });
});