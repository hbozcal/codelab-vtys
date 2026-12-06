import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import type { Exercise } from "./types";

const CONTENT_ROOT = path.join(process.cwd(), "content", "exercises");

const baseSchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().min(1).max(120),
  track: z.string().min(1).max(32),
  summary: z.string().max(400).optional(),
  type: z.enum(["multiple-choice", "fill-blank", "sql-assert"]),
});

const mcqSchema = baseSchema.extend({
  type: z.literal("multiple-choice"),
  question: z.string().min(1),
  options: z.array(z.string().min(1)).min(2).max(8),
  correctIndex: z.number().int().min(0),
  explanation: z.string().optional(),
});

const fillSchema = baseSchema.extend({
  type: z.literal("fill-blank"),
  prompt: z.string().min(1),
  answers: z.array(z.string().min(1)).min(1).max(12),
  explanation: z.string().optional(),
});

const sqlSchema = baseSchema.extend({
  type: z.literal("sql-assert"),
  setupSql: z.string().min(1),
  prompt: z.string().min(1),
  starterSql: z.string().optional(),
  expectedRows: z
    .array(z.record(z.string(), z.union([z.string(), z.number(), z.null()])))
    .optional(),
  expectedAnswer: z.string().optional(),
  explanation: z.string().optional(),
}).refine((d) => !!d.expectedRows?.length || !!d.expectedAnswer, {
  message: "sql-assert için expectedRows veya expectedAnswer gerekli",
});

const exerciseSchema = z.discriminatedUnion("type", [
  mcqSchema,
  fillSchema,
  sqlSchema,
]);

let cache: Exercise[] | null = null;

function walkYaml(dir: string, acc: string[] = []): string[] {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkYaml(full, acc);
    else if (/\.ya?ml$/i.test(entry.name)) acc.push(full);
  }
  return acc;
}

export function loadAllExercises(force = false): Exercise[] {
  if (cache && !force) return cache;
  const files = walkYaml(CONTENT_ROOT);
  const list: Exercise[] = [];

  for (const file of files) {
    const raw = fs.readFileSync(file, "utf8");
    const { data } = matter(raw.startsWith("---") ? raw : `---\n${raw}\n---\n`);
    const parsed = exerciseSchema.safeParse(data);
    if (!parsed.success) {
      throw new Error(
        `Geçersiz alıştırma: ${file}\n${parsed.error.issues.map((i) => i.message).join("; ")}`
      );
    }
    const ex = parsed.data;
    if (ex.type === "multiple-choice" && ex.correctIndex >= ex.options.length) {
      throw new Error(`correctIndex aralık dışı: ${file}`);
    }
    list.push(ex as Exercise);
  }

  cache = list.sort((a, b) =>
    a.track === b.track ? a.id.localeCompare(b.id) : a.track.localeCompare(b.track)
  );
  return cache;
}

export function getExercise(id: string): Exercise | undefined {
  return loadAllExercises().find((e) => e.id === id);
}