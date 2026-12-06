import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

function walk(dir: string, acc: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (entry.name.endsWith(".mdx")) acc.push(full);
  }
  return acc;
}

const root = path.join(process.cwd(), "content/lessons");
const preferredSql = new Set([
  "home",
  "intro",
  "select",
  "insert",
  "update-delete",
  "join",
  "create-table",
  "group-by",
  "having",
  "subqueries",
  "indexes",
  "views",
  "transactions",
  "constraints",
  "normalization",
  "window-functions",
]);

for (const track of fs.readdirSync(root)) {
  const dir = path.join(root, track);
  if (!fs.statSync(dir).isDirectory()) continue;

  const files = walk(dir);
  const rows = files.map((f) => {
    const raw = fs.readFileSync(f, "utf8");
    const { data, content } = matter(raw);
    return { f, data, content };
  });

  rows.sort(
    (a, b) =>
      Number(a.data.order ?? 0) - Number(b.data.order ?? 0) ||
      String(a.data.slug).localeCompare(String(b.data.slug)),
  );

  let list = rows;
  if (track === "sql" && rows.length > 40) {
    const preferred = rows.filter((r) => preferredSql.has(String(r.data.slug)));
    const rest = rows.filter((r) => !preferredSql.has(String(r.data.slug)));
    list = [...preferred, ...rest].slice(0, 40);
    const keep = new Set(list.map((r) => r.f));
    for (const row of rows) {
      if (!keep.has(row.f)) fs.unlinkSync(row.f);
    }
  }

  list.forEach((row, index) => {
    row.data.order = index;
    const out = matter.stringify(row.content.replace(/^\uFEFF?/, "").replace(/^\n+/, ""), row.data);
    fs.writeFileSync(row.f, out.endsWith("\n") ? out : `${out}\n`, "utf8");
  });

  console.log(`${track}: ${list.length}`);
}
