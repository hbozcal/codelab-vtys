/**
 * Commit + strip Cursor Co-authored-by trailer (hooks may re-add it).
 * Usage: node scripts/git-commit-clean.mjs "subject" "body"
 */
import { execFileSync } from "node:child_process";

const subject = process.argv[2];
const body = process.argv[3] ?? "";
if (!subject) {
  console.error("Usage: node scripts/git-commit-clean.mjs <subject> [body]");
  process.exit(1);
}

const msg = body ? `${subject}\n\n${body}\n` : `${subject}\n`;
execFileSync("git", ["commit", "-m", msg], { stdio: "inherit" });

const log = execFileSync("git", ["log", "-1", "--format=%B"], {
  encoding: "utf8",
});
if (!log.includes("Co-authored-by: Cursor")) {
  process.exit(0);
}

const tree = execFileSync("git", ["rev-parse", "HEAD^{tree}"], {
  encoding: "utf8",
}).trim();
const parent = execFileSync("git", ["rev-parse", "HEAD^"], {
  encoding: "utf8",
}).trim();
const oid = execFileSync("git", ["commit-tree", tree, "-p", parent, "-m", msg], {
  encoding: "utf8",
}).trim();
const branch = execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], {
  encoding: "utf8",
}).trim();
execFileSync("git", ["update-ref", `refs/heads/${branch}`, oid], {
  stdio: "inherit",
});
console.log("stripped Cursor trailer");
