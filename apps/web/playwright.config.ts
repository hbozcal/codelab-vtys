import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.PORT || 3000);
const baseURL = process.env.PLAYWRIGHT_BASE_URL || `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: "npm run start -- -p " + port,
        url: baseURL,
        // CI veya RATE_LIMIT_MAX düşükken eski sunucuyu yeniden kullanma
        reuseExistingServer:
          !process.env.CI && process.env.RATE_LIMIT_MAX === undefined,
        timeout: 120_000,
        env: {
          ...process.env,
          RATE_LIMIT_MAX: process.env.RATE_LIMIT_MAX || "60",
          RATE_LIMIT_SQL_MAX: process.env.RATE_LIMIT_SQL_MAX || "20",
          ANALYTICS_ENABLED: "false",
        },
      },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
