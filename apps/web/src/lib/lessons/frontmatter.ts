import { z } from "zod";

export const tryItSchema = z.object({
  lang: z.enum(["html", "css", "javascript", "sql"]),
  code: z.string(),
  seedSql: z.string().optional(),
});

export const exampleSchema = z.object({
  title: z.string(),
  lang: z.enum(["html", "css", "javascript", "sql"]),
  code: z.string(),
});

export const lessonFrontmatterSchema = z.object({
  title: z.string().min(1),
  track: z.enum([
    "html",
    "css",
    "javascript",
    "sql",
    "mysql",
    "postgresql",
    "mongodb",
  ]),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  order: z.number().int().nonnegative(),
  section: z.string().min(1),
  summary: z.string().min(1),
  duration: z.number().int().positive().optional().default(5),
  tags: z.array(z.string()).optional().default([]),
  keywords: z.array(z.string()).optional().default([]),
  related: z.array(z.string()).optional().default([]),
  quiz: z.string().nullable().optional().default(null),
  exercise: z.string().nullable().optional().default(null),
  example: exampleSchema.optional(),
  tryIt: tryItSchema.optional(),
});

export type LessonFrontmatter = z.infer<typeof lessonFrontmatterSchema>;
