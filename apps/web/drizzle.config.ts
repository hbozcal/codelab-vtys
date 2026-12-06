import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "../../packages/db/src/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  strict: true,
  dbCredentials: {
    url:
      process.env.DATABASE_URL ??
      "postgresql://codelab:codelab@localhost:5432/codelab_vtys",
  },
});
