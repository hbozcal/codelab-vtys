import { graphFromTables, type SchemaTable } from "./sql/schema-graph";

export type SqlColumnType = "INTEGER" | "TEXT" | "REAL" | "BOOLEAN" | "DATE";

export type ColumnInput = {
  name: string;
  type: SqlColumnType;
  pk?: boolean;
  fk?: { table: string; column: string };
};

export type TableInput = {
  name: string;
  columns: ColumnInput[];
  rowCount?: number;
};

/** Eski basit API (geri uyumlu) */
export interface GenerateInput {
  tableName: string;
  numericCount: number;
  textCount: number;
  rowCount?: number;
  /** Gelişmiş: özel kolonlar / çoklu tablo */
  tables?: TableInput[];
  seed?: number;
}

export interface GenerateResult {
  tableName: string;
  ddl: string;
  dml: string;
  fullScript: string;
  columns: { name: string; type: string; kind: "id" | "numeric" | "text" | "other" }[];
  previewRows: Record<string, string | number | boolean>[];
  tables: SchemaTable[];
  er: ReturnType<typeof graphFromTables>;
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

export function sanitizeIdent(name: string): string {
  const cleaned = name.trim().toLowerCase().replace(/[^a-z0-9_]/g, "_");
  const withPrefix = /^[a-z_]/.test(cleaned) ? cleaned : `t_${cleaned}`;
  return withPrefix.slice(0, 48) || "sample_table";
}

/** Deterministic pseudo-random for stable demos */
export function sampleInt(seed: number, min: number, max: number): number {
  const x = Math.sin(seed * 999) * 10000;
  const frac = x - Math.floor(x);
  return min + Math.floor(frac * (max - min + 1));
}

function simpleToTables(input: GenerateInput): TableInput[] {
  if (input.tables?.length) {
    return input.tables.map((t) => ({
      name: sanitizeIdent(t.name),
      rowCount: t.rowCount,
      columns: t.columns.map((c) => ({
        ...c,
        name: sanitizeIdent(c.name),
        fk: c.fk
          ? {
              table: sanitizeIdent(c.fk.table),
              column: sanitizeIdent(c.fk.column),
            }
          : undefined,
      })),
    }));
  }

  const tableName = sanitizeIdent(input.tableName || "sample_table");
  const numericCount = Math.max(0, Math.min(30, Math.floor(input.numericCount)));
  const textCount = Math.max(0, Math.min(30, Math.floor(input.textCount)));
  if (numericCount + textCount === 0) {
    throw new Error("En az bir sayısal veya metinsel alan gerekli.");
  }

  const columns: ColumnInput[] = [{ name: "id", type: "INTEGER", pk: true }];
  for (let i = 1; i <= numericCount; i++) {
    columns.push({ name: `num_${i}`, type: "INTEGER" });
  }
  for (let i = 1; i <= textCount; i++) {
    columns.push({ name: `text_${i}`, type: "TEXT" });
  }
  return [{ name: tableName, columns, rowCount: input.rowCount }];
}

function sampleValue(
  col: ColumnInput,
  row: number,
  seedBase: number,
  fkPool: Map<string, number[]>
): string | number | boolean {
  if (col.pk) return row;
  if (col.fk) {
    const pool = fkPool.get(col.fk.table) ?? [1];
    return pool[(row - 1) % pool.length];
  }
  switch (col.type) {
    case "INTEGER":
      return sampleInt(seedBase + row * 17 + col.name.length, 1, 999);
    case "REAL":
      return sampleInt(seedBase + row * 13 + col.name.length, 10, 999) / 10;
    case "BOOLEAN":
      return sampleInt(seedBase + row + col.name.length, 0, 1) === 1;
    case "DATE": {
      const day = sampleInt(seedBase + row * 3, 1, 28);
      const month = sampleInt(seedBase + row * 5, 1, 12);
      return `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }
    default: {
      const t = TEXT_SAMPLES[(row + col.name.length) % TEXT_SAMPLES.length];
      return `${t}_${row}`;
    }
  }
}

function sqlLiteral(v: string | number | boolean): string {
  if (typeof v === "number") return String(v);
  if (typeof v === "boolean") return v ? "1" : "0";
  return `'${v.replace(/'/g, "''")}'`;
}

export function generateDatabase(input: GenerateInput): GenerateResult {
  const seed = input.seed ?? 1;
  const tablesIn = simpleToTables(input);
  const ddlParts: string[] = [];
  const dmlParts: string[] = [];
  const schemaTables: SchemaTable[] = [];
  const fkPool = new Map<string, number[]>();
  let previewRows: GenerateResult["previewRows"] = [];
  let primaryColumns: GenerateResult["columns"] = [];
  let primaryName = tablesIn[0]?.name ?? "sample_table";

  for (const table of tablesIn) {
    if (!table.columns.length) {
      throw new Error(`${table.name}: en az bir kolon gerekli.`);
    }
    const rowCount = Math.max(1, Math.min(100, Math.floor(table.rowCount ?? input.rowCount ?? 10)));
    const hasPk = table.columns.some((c) => c.pk);
    const columns = hasPk
      ? table.columns
      : [{ name: "id", type: "INTEGER" as const, pk: true }, ...table.columns];

    const colDefs = columns
      .map((c) => {
        let def = `  ${c.name} ${c.type}`;
        if (c.pk) def += " PRIMARY KEY";
        if (c.fk) def += ` REFERENCES ${c.fk.table}(${c.fk.column})`;
        return def;
      })
      .join(",\n");

    ddlParts.push(`CREATE TABLE ${table.name} (\n${colDefs}\n);`);

    const ids: number[] = [];
    const valueLines: string[] = [];
    const rows: GenerateResult["previewRows"] = [];

    for (let r = 1; r <= rowCount; r++) {
      const row: Record<string, string | number | boolean> = {};
      const vals: string[] = [];
      for (const col of columns) {
        const v = sampleValue(col, r, seed + table.name.length, fkPool);
        row[col.name] = v;
        vals.push(sqlLiteral(v));
        if (col.pk && typeof v === "number") ids.push(v);
      }
      rows.push(row);
      valueLines.push(`(${vals.join(", ")})`);
    }

    fkPool.set(table.name, ids.length ? ids : [1]);
    const insertCols = columns.map((c) => c.name).join(", ");
    dmlParts.push(
      `INSERT INTO ${table.name} (${insertCols}) VALUES\n${valueLines.join(",\n")};`
    );

    schemaTables.push({
      name: table.name,
      columns: columns.map((c) => ({
        name: c.name,
        type: c.type,
        pk: c.pk,
        fk: c.fk,
      })),
    });

    if (table.name === tablesIn[0].name) {
      primaryName = table.name;
      previewRows = rows;
      primaryColumns = columns.map((c) => ({
        name: c.name,
        type: c.type,
        kind: c.pk
          ? ("id" as const)
          : c.type === "INTEGER" || c.type === "REAL"
            ? ("numeric" as const)
            : c.type === "TEXT"
              ? ("text" as const)
              : ("other" as const),
      }));
    }
  }

  const ddl = ddlParts.join("\n\n");
  const dml = dmlParts.join("\n\n");
  const fullScript = `${ddl}\n\n${dml}`;
  const er = graphFromTables(schemaTables);

  return {
    tableName: primaryName,
    ddl,
    dml,
    fullScript,
    columns: primaryColumns,
    previewRows,
    tables: schemaTables,
    er,
  };
}
