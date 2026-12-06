import { describe, expect, it, vi } from "vitest";
import { getTableName, getTableColumns } from "drizzle-orm";
import { generatedSchemas, snippets, sandboxSessions } from "./schema";

vi.mock("@/lib/db/client", () => ({
  db: {},
  pgClient: {},
}));

describe("drizzle schema shape", () => {
  it("sandbox_sessions temel sütunları", () => {
    expect(getTableName(sandboxSessions)).toBe("sandbox_sessions");
    const cols = Object.keys(getTableColumns(sandboxSessions));
    expect(cols).toEqual(
      expect.arrayContaining(["id", "schemaName", "createdAt", "lastUsedAt"])
    );
  });

  it("generated_schemas DB Lab paylaşımları için", () => {
    expect(getTableName(generatedSchemas)).toBe("generated_schemas");
    const cols = Object.keys(getTableColumns(generatedSchemas));
    expect(cols).toEqual(
      expect.arrayContaining([
        "id",
        "sessionId",
        "title",
        "script",
        "tables",
        "preview",
        "createdAt",
      ])
    );
    expect(cols).not.toContain("tableName");
    expect(cols).not.toContain("numericCount");
  });

  it("snippets Try-it paylaşımları için", () => {
    expect(getTableName(snippets)).toBe("snippets");
    const cols = Object.keys(getTableColumns(snippets));
    expect(cols).toEqual(
      expect.arrayContaining([
        "id",
        "title",
        "html",
        "css",
        "js",
        "files",
        "readOnly",
        "createdAt",
        "updatedAt",
      ])
    );
  });
});