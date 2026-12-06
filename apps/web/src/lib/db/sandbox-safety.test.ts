import { describe, expect, it } from "vitest";
import { assertSafeSql } from "./sandbox";

describe("assertSafeSql", () => {
  it("zararsız SELECT'e izin verir", () => {
    expect(() => assertSafeSql("SELECT 1")).not.toThrow();
  });

  it("tehlikeli komutları engeller", () => {
    expect(() => assertSafeSql("DROP DATABASE codelab_vtys")).toThrow(/güvenlik/);
    expect(() => assertSafeSql("CREATE ROLE evil")).toThrow(/güvenlik/);
  });

  it("allowlist dışı ilk anahtar kelimeleri engeller", () => {
    expect(() => assertSafeSql("TRUNCATE users")).toThrow(/güvenlik/);
    expect(() => assertSafeSql("LOAD 'evil.sql'")).toThrow(/güvenlik/);
  });

  it("CTE (WITH) ve yorum öncesi SELECT'e izin verir", () => {
    expect(() =>
      assertSafeSql("WITH cte AS (SELECT 1 AS n) SELECT n FROM cte")
    ).not.toThrow();
    expect(() => assertSafeSql("-- setup\nSELECT 1")).not.toThrow();
  });
});
