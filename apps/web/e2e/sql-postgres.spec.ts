import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";

const hasPostgres =
  Boolean(process.env.DATABASE_URL?.trim()) &&
  !/^(skip|disabled|false|0)$/i.test(process.env.DATABASE_URL!.trim());

test.describe("PostgreSQL sandbox", () => {
  test.beforeEach(() => {
    test.skip(!hasPostgres, "DATABASE_URL yok — Postgres E2E atlanıyor");
  });

  test("/api/sql/run — SELECT döner", async ({ request }) => {
    const sessionId = randomUUID();

    const res = await request.post("/api/sql/run", {
      data: {
        sql: "SELECT 1 AS one, 'codelab' AS label;",
        sessionId,
      },
    });

    expect(res.status()).toBe(200);
    const body = (await res.json()) as {
      results?: { columns: string[]; rows: Record<string, unknown>[] }[];
      message?: string;
    };
    expect(body.results).toBeDefined();
    expect(body.results!.length).toBeGreaterThan(0);
    const rows = body.results![0]!.rows;
    expect(rows.some((r) => r.one === 1 || r.one === "1")).toBe(true);
  });

  test("SQL dersi — PostgreSQL motoru", async ({ page }) => {
    test.setTimeout(90_000);
    const sessionId = randomUUID();

    await page.context().addCookies([
      {
        name: "codelab_session",
        value: sessionId,
        url: "http://127.0.0.1:3000",
      },
    ]);

    await page.goto("/tutorials/sql/select");
    await page.getByRole("button", { name: /PostgreSQL/i }).click();

    await expect(page.getByTestId("sql-engine-ready")).toBeVisible({
      timeout: 15_000,
    });

    await page.getByTestId("sql-run").click();

    await expect(page.getByRole("table")).toBeVisible({ timeout: 25_000 });
  });
});