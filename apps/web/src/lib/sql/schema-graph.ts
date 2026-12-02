/**
 * Şema modeli → ER diyagram düğüm/kenarları.
 * Hem yapılandırılmış tablo tanımlarından hem kaba DDL parse ile çalışır.
 */

export type SchemaColumn = {
  name: string;
  type: string;
  pk?: boolean;
  fk?: { table: string; column: string };
};

export type SchemaTable = {
  name: string;
  columns: SchemaColumn[];
};

export type ErEdge = {
  fromTable: string;
  fromColumn: string;
  toTable: string;
  toColumn: string;
};

export type ErGraph = {
  tables: SchemaTable[];
  edges: ErEdge[];
};

export function graphFromTables(tables: SchemaTable[]): ErGraph {
  const edges: ErEdge[] = [];
  for (const t of tables) {
    for (const c of t.columns) {
      if (c.fk) {
        edges.push({
          fromTable: t.name,
          fromColumn: c.name,
          toTable: c.fk.table,
          toColumn: c.fk.column,
        });
      }
    }
  }
  return { tables, edges };
}

/** Basit CREATE TABLE / REFERENCES / FOREIGN KEY yakalayıcı */
export function graphFromSql(script: string): ErGraph {
  const tables: SchemaTable[] = [];
  const edges: ErEdge[] = [];
  const createRe =
    /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z_][\w]*)\s*\(([\s\S]*?)\)\s*;/gi;
  let m: RegExpExecArray | null;
  while ((m = createRe.exec(script))) {
    const name = m[1].toLowerCase();
    const body = m[2];
    const columns: SchemaColumn[] = [];
    const lines = body
      .split(/,(?![^(]*\))/)
      .map((l) => l.trim())
      .filter(Boolean);

    for (const line of lines) {
      const fkInline = line.match(
        /^([a-zA-Z_][\w]*)\s+(\w+(?:\([^)]*\))?).*?\bREFERENCES\s+([a-zA-Z_][\w]*)\s*\(\s*([a-zA-Z_][\w]*)\s*\)/i
      );
      if (fkInline) {
        columns.push({
          name: fkInline[1].toLowerCase(),
          type: fkInline[2].toUpperCase(),
          fk: { table: fkInline[3].toLowerCase(), column: fkInline[4].toLowerCase() },
        });
        edges.push({
          fromTable: name,
          fromColumn: fkInline[1].toLowerCase(),
          toTable: fkInline[3].toLowerCase(),
          toColumn: fkInline[4].toLowerCase(),
        });
        continue;
      }

      const fkTable = line.match(
        /^FOREIGN\s+KEY\s*\(\s*([a-zA-Z_][\w]*)\s*\)\s*REFERENCES\s+([a-zA-Z_][\w]*)\s*\(\s*([a-zA-Z_][\w]*)\s*\)/i
      );
      if (fkTable) {
        const col = columns.find((c) => c.name === fkTable[1].toLowerCase());
        if (col) {
          col.fk = {
            table: fkTable[2].toLowerCase(),
            column: fkTable[3].toLowerCase(),
          };
        }
        edges.push({
          fromTable: name,
          fromColumn: fkTable[1].toLowerCase(),
          toTable: fkTable[2].toLowerCase(),
          toColumn: fkTable[3].toLowerCase(),
        });
        continue;
      }

      if (/^(PRIMARY|UNIQUE|CHECK|CONSTRAINT)\b/i.test(line)) continue;

      const col = line.match(/^([a-zA-Z_][\w]*)\s+(\w+(?:\([^)]*\))?)/);
      if (!col) continue;
      columns.push({
        name: col[1].toLowerCase(),
        type: col[2].toUpperCase(),
        pk: /\bPRIMARY\s+KEY\b/i.test(line),
      });
    }
    tables.push({ name, columns });
  }
  return { tables, edges };
}
