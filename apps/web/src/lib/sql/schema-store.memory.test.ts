import { describe, expect, it, vi, beforeEach } from "vitest";
import { saveSchema, loadSchema } from "./schema-store";
import { resetPostgresAvailabilityCacheForTests } from "@/lib/db/postgres-availability";

vi.mock("@/lib/db/client", () => ({
  db: {
    execute: vi.fn().mockRejectedValue(new Error("no db")),
    insert: vi.fn(),
    select: vi.fn(),
  },
  pgClient: {},
}));

vi.mock("@/lib/db/postgres-availability", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/db/postgres-availability")>();
  return {
    ...actual,
    shouldUsePostgresStore: vi.fn().mockResolvedValue(false),
  };
});

describe("schema-store memory fallback", () => {
  beforeEach(() => {
    resetPostgresAvailabilityCacheForTests();
  });

  it("kaydet ve yükle", async () => {
    const saved = await saveSchema({
      title: "Test",
      script: "CREATE TABLE t (id int);",
      tables: [{ name: "t", columns: [{ name: "id", type: "int" }] }],
    });
    expect(saved.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );
    const loaded = await loadSchema(saved.id);
    expect(loaded?.title).toBe("Test");
    expect(loaded?.tables[0].name).toBe("t");
  });
});