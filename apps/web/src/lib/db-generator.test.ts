import { describe, expect, it } from "vitest";
import { generateDatabase } from "./db-generator";
import { graphFromSql } from "./sql/schema-graph";
import { rowsToCsv } from "./sql/export";
import { SAMPLE_DATABASES } from "./sql/sample-databases";

describe("generateDatabase", () => {
  it("üretir: id + sayısal + metinsel alanlar ve örnek satırlar", () => {
    const result = generateDatabase({
      tableName: "Musteri!",
      numericCount: 2,
      textCount: 1,
      rowCount: 5,
    });

    expect(result.tableName).toBe("musteri_");
    expect(result.ddl).toContain("CREATE TABLE musteri_");
    expect(result.ddl).toContain("num_1");
    expect(result.ddl).toContain("text_1");
    expect(result.previewRows).toHaveLength(5);
    expect(result.previewRows[0]).toHaveProperty("id", 1);
    expect(result.fullScript).toContain("INSERT INTO");
    expect(result.er.tables.length).toBe(1);
  });

  it("alan yoksa hata verir", () => {
    expect(() =>
      generateDatabase({ tableName: "x", numericCount: 0, textCount: 0 })
    ).toThrow(/En az bir/);
  });

  it("FK’li çoklu tablo üretir", () => {
    const result = generateDatabase({
      tableName: "x",
      numericCount: 0,
      textCount: 0,
      seed: 7,
      tables: [
        {
          name: "customers",
          rowCount: 3,
          columns: [
            { name: "id", type: "INTEGER", pk: true },
            { name: "name", type: "TEXT" },
          ],
        },
        {
          name: "orders",
          rowCount: 4,
          columns: [
            { name: "id", type: "INTEGER", pk: true },
            {
              name: "customer_id",
              type: "INTEGER",
              fk: { table: "customers", column: "id" },
            },
          ],
        },
      ],
    });
    expect(result.fullScript).toContain("REFERENCES customers(id)");
    expect(result.er.edges).toHaveLength(1);
    expect(result.tables).toHaveLength(2);
  });
});

describe("schema-graph + export", () => {
  it("örnek shop DB’den ER üretir", () => {
    const shop = SAMPLE_DATABASES.find((d) => d.id === "shop")!;
    const g = graphFromSql(shop.script);
    expect(g.tables.length).toBeGreaterThanOrEqual(5);
    expect(g.edges.length).toBeGreaterThanOrEqual(3);
  });

  it("CSV UTF-8 BOM ve TR karakter içerir", () => {
    const csv = rowsToCsv(["şehir"], [{ şehir: "İzmir" }]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain("İzmir");
  });
});
