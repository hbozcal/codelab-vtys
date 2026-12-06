import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      include: [
        "src/lib/security/**/*.ts",
        "src/lib/playground/**/*.ts",
        "src/lib/exercises/**/*.ts",
        "src/lib/progress/**/*.ts",
      ],
      exclude: ["**/*.test.ts"],
      thresholds: {
        lines: 40,
        statements: 40,
        functions: 35,
        branches: 30,
      },
    },
    env: {
      NODE_ENV: "test",
      ANALYTICS_ENABLED: "false",
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
