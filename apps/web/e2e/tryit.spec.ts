import { test, expect } from "@playwright/test";

test.describe("Try it full editor", () => {
  test("aç, yaz, çalıştır, önizleme veya konsol", async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto("/tryit");

    await expect(page.getByTestId("code-playground")).toBeVisible();

    const preview = page.getByTestId("tryit-preview-iframe");
    const consolePanel = page.getByTestId("tryit-console");

    await page.getByTestId("tryit-run").click();
    await expect(preview).toBeVisible();

    await page.getByRole("tab", { name: "JavaScript" }).click();
    const monaco = page.locator(".monaco-editor").first();
    await monaco.click();
    await page.keyboard.type("console.log('e2e-tryit');");

    await page.getByTestId("tryit-run").click();

    await expect
      .poll(
        async () => {
          const text = await consolePanel.innerText();
          return text.includes("e2e-tryit") || (await preview.innerText()).length > 0;
        },
        { timeout: 15_000 }
      )
      .toBe(true);
  });
});