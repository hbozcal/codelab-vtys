import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const routes = ["/", "/tutorials/html/home", "/db-lab", "/tryit"] as const;

for (const path of routes) {
  test(`a11y: ${path} serious/critical yok`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("#main-content")).toBeVisible({ timeout: 30_000 });

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const blocking = results.violations.filter((v) =>
      ["critical", "serious"].includes(v.impact ?? "")
    );

    if (blocking.length > 0) {
      const summary = blocking
        .map((v) => `${v.id} (${v.impact}): ${v.help}`)
        .join("\n");
      expect.soft(blocking, summary).toHaveLength(0);
    }

    expect(blocking).toHaveLength(0);
  });
}