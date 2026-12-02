/**
 * Smoke checks for CodeLab VTYS HTTP routes.
 * Usage: node scripts/smoke.mjs [baseUrl]
 */
const base = process.argv[2] || "http://localhost:3000";

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

const res = await fetch(`${base}/api/db/generate`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    tableName: "smoke_api",
    numericCount: 2,
    textCount: 1,
    rowCount: 3,
  }),
});
const data = await res.json();
assert(res.ok, data.error || "generate api failed");
assert(data.ddl?.includes("CREATE TABLE"), "missing ddl");
assert(data.previewRows?.length === 3, "expected 3 preview rows");
assert(data.columns?.some((c) => c.name === "num_1"), "missing num_1");
console.log("✓ POST /api/db/generate");

const home = await fetch(base);
assert(home.ok, "home failed");
const html = await home.text();
assert(html.includes("Learn to Code"), "home missing hero");
console.log("✓ GET /");

const sqlPage = await fetch(`${base}/tutorials/sql/select`);
assert(sqlPage.ok, "sql lesson failed");
console.log("✓ GET /tutorials/sql/select");

const lab = await fetch(`${base}/db-lab`);
assert(lab.ok, "db-lab failed");
console.log("✓ GET /db-lab");

console.log("Smoke finished OK.");
