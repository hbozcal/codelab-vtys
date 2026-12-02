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
});
