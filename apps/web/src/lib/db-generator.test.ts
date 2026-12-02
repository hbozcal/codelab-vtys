import { describe, expect, it } from "vitest";
import { generateDatabase } from "./db-generator";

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
  });

  it("alan yoksa hata verir", () => {
    expect(() =>
      generateDatabase({ tableName: "x", numericCount: 0, textCount: 0 })
    ).toThrow(/En az bir/);
  });
});
