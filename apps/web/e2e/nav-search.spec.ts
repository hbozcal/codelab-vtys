import { test, expect } from "@playwright/test";

test.describe("Faz 1 navigasyon ve arama", () => {
  test("mega menü ve arama", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("tutorials-mega-trigger").click();
    await expect(page.getByTestId("tutorials-mega-panel")).toBeVisible();
    await page.keyboard.press("Escape");

    await page.getByTestId("search-open").first().click();
    await expect(page.getByTestId("search-dialog")).toBeVisible();
    await page.getByTestId("search-input").fill("join");
    await expect(page.getByTestId("search-results").getByText(/SQL JOIN/i)).toBeVisible();
  });

  test("360px genişlikte yatay taşma yok", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto("/");
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth + 1;
    });
    expect(overflow).toBe(false);
  });
});
