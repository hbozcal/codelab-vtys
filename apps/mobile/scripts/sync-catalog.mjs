/**
 * Web ders kataloğu ve public içerik JSON'larını mobile assets'e kopyalar.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const here = path.dirname(fileURLToPath(import.meta.url));
const mobileRoot = path.join(here, "..");
const repoRoot = path.join(mobileRoot, "..", "..");
const webRoot = path.join(repoRoot, "apps", "web");

const catalogSrc = path.join(
  webRoot,
  "src",
  "lib",
  "lessons",
  "generated-catalog.json"
);
const catalogDest = path.join(mobileRoot, "assets", "catalog.json");

function run(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
    ...opts,
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

console.log("Generating web catalog…");
run("npm", ["run", "content:catalog", "-w", "web"], { cwd: repoRoot });

if (!fs.existsSync(catalogSrc)) {
  console.error(`Missing catalog: ${catalogSrc}`);
  process.exit(1);
}

fs.mkdirSync(path.dirname(catalogDest), { recursive: true });
fs.copyFileSync(catalogSrc, catalogDest);
console.log(`Copied catalog → ${path.relative(repoRoot, catalogDest)}`);

console.log("Exporting exercises, exams, samples…");
run("npx", ["tsx", "scripts/export-mobile-content.ts"], { cwd: webRoot });

console.log("Content sync complete.");