import { describe, expect, it } from "vitest";
import { graphFromSql } from "./schema-graph";

describe("graphFromSql", () => {
  it("inline REFERENCES yakalar", () => {
    const g = graphFromSql(`
      CREATE TABLE a (id INTEGER PRIMARY KEY);
      CREATE TABLE b (
        id INTEGER PRIMARY KEY,
        a_id INTEGER REFERENCES a(id)
      );
    `);
    expect(g.tables.map((t) => t.name).sort()).toEqual(["a", "b"]);
    expect(g.edges[0]).toMatchObject({
      fromTable: "b",
      fromColumn: "a_id",
      toTable: "a",
      toColumn: "id",
    });
  });
});
