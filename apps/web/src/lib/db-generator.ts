export interface GenerateInput {
  tableName: string;
  numericCount: number;
  textCount: number;
  rowCount?: number;
}

export interface GenerateResult {
  tableName: string;
  ddl: string;
  dml: string;
  fullScript: string;
  columns: { name: string; type: string; kind: "id" | "numeric" | "text" }[];
  previewRows: Record<string, string | number>[];
}

const TEXT_SAMPLES = [
  "Ankara",
  "İzmir",
  "Bursa",
  "CodeLab",
  "Alpha",
  "Beta",
  "Gamma",
  "Delta",
  "Omega",
  "Nova",
];

function sanitizeIdent(name: string): string {
  const cleaned = name.trim().toLowerCase().replace(/[^a-z0-9_]/g, "_");
  const withPrefix = /^[a-z_]/.test(cleaned) ? cleaned : `t_${cleaned}`;
  return withPrefix.slice(0, 48) || "sample_table";
}

/** Deterministic pseudo-random for stable demos */
function sampleInt(seed: number, min: number, max: number): number {
  const x = Math.sin(seed * 999) * 10000;
  const frac = x - Math.floor(x);
  return min + Math.floor(frac * (max - min + 1));
}

export function generateDatabase(input: GenerateInput): GenerateResult {
  const tableName = sanitizeIdent(input.tableName || "sample_table");
  const numericCount = Math.max(0, Math.min(30, Math.floor(input.numericCount)));
  const textCount = Math.max(0, Math.min(30, Math.floor(input.textCount)));
  const rowCount = Math.max(1, Math.min(100, Math.floor(input.rowCount ?? 10)));

  if (numericCount + textCount === 0) {
    throw new Error("En az bir sayısal veya metinsel alan gerekli.");
  }

  const columns: GenerateResult["columns"] = [
    { name: "id", type: "INTEGER", kind: "id" },
  ];

  for (let i = 1; i <= numericCount; i++) {
    columns.push({ name: `num_${i}`, type: "INTEGER", kind: "numeric" });
  }
  for (let i = 1; i <= textCount; i++) {
    columns.push({ name: `text_${i}`, type: "TEXT", kind: "text" });
  }

  const colDefs = columns
    .map((c) =>
      c.kind === "id"
        ? "  id INTEGER PRIMARY KEY"
        : `  ${c.name} ${c.type}`
    )
    .join(",\n");

  const ddl = `CREATE TABLE ${tableName} (\n${colDefs}\n);`;

  const previewRows: Record<string, string | number>[] = [];
  const valueLines: string[] = [];

  for (let r = 1; r <= rowCount; r++) {
    const row: Record<string, string | number> = { id: r };
    const vals: string[] = [String(r)];

    for (const col of columns) {
      if (col.kind === "id") continue;
      if (col.kind === "numeric") {
        const n = sampleInt(r * 17 + col.name.length, 1, 999);
        row[col.name] = n;
        vals.push(String(n));
      } else {
        const t = TEXT_SAMPLES[(r + col.name.length) % TEXT_SAMPLES.length];
        const value = `${t}_${r}`;
        row[col.name] = value;
        vals.push(`'${value.replace(/'/g, "''")}'`);
      }
    }

    previewRows.push(row);
    valueLines.push(`(${vals.join(", ")})`);
  }

  const insertCols = columns.map((c) => c.name).join(", ");
  const dml = `INSERT INTO ${tableName} (${insertCols}) VALUES\n${valueLines.join(",\n")};`;
  const fullScript = `${ddl}\n\n${dml}`;

  return { tableName, ddl, dml, fullScript, columns, previewRows };
}
