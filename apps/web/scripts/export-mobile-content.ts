/**
 * Web içeriğini mobile assets JSON olarak yazar.
 * `apps/mobile/scripts/sync-catalog.mjs` tarafından çağrılır.
 */
import fs from "node:fs";
import path from "node:path";
import { toPublicExercise, exercisesJsonMayContainSecrets } from "@codelab/content-utils";
import { loadAllExercises } from "../src/lib/exercises/loader";
import { EXAM_TRACKS } from "@codelab/content-utils";
import { loadTrackExam } from "../src/lib/certificates/exam-loader";
import { SAMPLE_DATABASES } from "../src/lib/sql/sample-databases";

const repoRoot = path.join(__dirname, "..", "..", "..");
const mobileAssets = path.join(repoRoot, "apps", "mobile", "assets");

function writeJson(rel: string, data: unknown) {
  const dest = path.join(mobileAssets, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  console.log(`  → ${path.relative(repoRoot, dest)}`);
}

const exercises = loadAllExercises(true).map(toPublicExercise);
writeJson("data/exercises.json", exercises);
const exercisesFile = path.join(mobileAssets, "data", "exercises.json");
const exercisesRaw = fs.readFileSync(exercisesFile, "utf8");
if (exercisesJsonMayContainSecrets(exercisesRaw)) {
  throw new Error(
    "exercises.json must not contain answer keys (correctIndex, answers, expectedRows, expectedAnswer)"
  );
}

const exams: Record<string, unknown> = {};
for (const track of EXAM_TRACKS) {
  let exam;
  try {
    exam = loadTrackExam(track);
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.warn(`  skip exam ${track}: ${msg}`);
    continue;
  }
  if (!exam) continue;
  exams[track] = {
    title: exam.title,
    passPercent: exam.passPercent,
    track: exam.track,
    questions: exam.questions.map(({ correct: _c, ...q }) => q),
  };
}
writeJson("data/exams.json", exams);
const examsFile = path.join(mobileAssets, "data", "exams.json");
const examsRaw = fs.readFileSync(examsFile, "utf8");
if (/"correct"\s*:/.test(examsRaw)) {
  throw new Error("exams.json must not contain answer keys (correct)");
}

writeJson(
  "data/sample-databases.json",
  SAMPLE_DATABASES.map(({ id, title, description, script, starterQuery }) => ({
    id,
    title,
    description,
    script,
    starterQuery,
  }))
);