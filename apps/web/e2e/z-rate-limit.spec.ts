import { test, expect } from "@playwright/test";

/**
 * Rate limit E2E — dosya adı z- ile sonda çalışır (smoke kotayı tüketmesin diye değil;
 * bu test kotayı tüketir, bu yüzden en sonda olmalı).
 */
test.describe("API rate limit", () => {
  test("limit aşımında 429", async ({ request }) => {
    const max = Number(process.env.RATE_LIMIT_MAX || "60");
    test.skip(max > 10, "RATE_LIMIT_MAX düşük ayarlanmalı (CI'da 5)");

    let saw429 = false;
    for (let i = 0; i < max + 8; i++) {
      const res = await request.post("/api/db/generate", {
        data: {
          tableName: `rl_test_${i}`,
          numericCount: 1,
          textCount: 1,
          rowCount: 2,
        },
      });
      if (res.status() === 429) {
        saw429 = true;
        const body = await res.json();
        expect(body.error).toMatch(/çok fazla|retry/i);
        expect(res.headers()["retry-after"]).toBeTruthy();
        break;
      }
    }
    expect(saw429).toBe(true);
  });
});
