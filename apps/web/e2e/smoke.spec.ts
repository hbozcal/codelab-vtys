import { test, expect } from "@playwright/test";

test.describe("CodeLab VTYS smoke", () => {
  test("ana sayfa açılır", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Learn to Code" })).toBeVisible();
    await expect(page.getByTestId("top-nav")).toBeVisible();
  });

  test("ders açma ve Prev/Next", async ({ page }) => {
    await page.goto("/tutorials/sql/home");
    await expect(page.getByRole("heading", { name: "SQL Home" })).toBeVisible();
    await page.getByTestId("lesson-next").click();
    await expect(page).toHaveURL(/\/tutorials\/sql\/intro/);
    await page.getByTestId("lesson-prev").click();
    await expect(page).toHaveURL(/\/tutorials\/sql\/home/);
  });

  test("SQL Try it — SQLite Run", async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto("/tutorials/sql/select");
    await expect(page.getByRole("heading", { name: /Try it Yourself/i })).toBeVisible();

    const ready = page.getByTestId("sql-engine-ready");
    const err = page.getByTestId("sql-error");
    await Promise.race([
      ready.waitFor({ state: "visible", timeout: 60_000 }),
      err.waitFor({ state: "visible", timeout: 60_000 }).then(async () => {
        throw new Error(`SQLite init failed: ${await err.textContent()}`);
      }),
    ]);

    await page.getByTestId("sql-run").click();
    await expect(page.getByRole("table")).toBeVisible({ timeout: 20_000 });
  });

  test("DB Lab şema üretir", async ({ page }) => {
    await page.goto("/db-lab");
    await page.getByLabel("Tablo adı").fill("e2e_tablo");
    await page.getByLabel("Sayısal alan adedi").fill("2");
    await page.getByLabel("Metinsel alan adedi").fill("1");
    await page.getByLabel("Örnek satır").fill("5");
    await page.getByTestId("db-lab-generate").click();
    await expect(page.getByText(/CREATE TABLE e2e_tablo/i)).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByRole("table").first()).toBeVisible();
  });
});
