import type { SqlRunResult } from '@/lib/api';
import { splitSqlStatements } from '@/lib/sql-statements';

function firstKeyword(sql: string): string {
  const cleaned = sql.replace(/^\s*(--[^\n]*\n|\/\*[\s\S]*?\*\/)*/g, '').trim();
  const m = /^([a-z]+)/i.exec(cleaned);
  return m?.[1]?.toUpperCase() ?? '';
}

function rowsToMatrix(rows: Record<string, unknown>[]): {
  columns: string[];
  rows: unknown[][];
} {
  if (!rows.length) {
    return { columns: [], rows: [] };
  }
  const columns = Object.keys(rows[0]!);
  const matrix = rows.map((row) => columns.map((c) => row[c] ?? null));
  return { columns, rows: matrix };
}

/**
 * Run SQL in a throwaway on-device SQLite DB (expo-sqlite).
 * Matches `/api/sql/run` shape for SqlRunner.
 */
export async function runLocalSql(sql: string, seedSql?: string): Promise<SqlRunResult> {
  const SQLite = await import('expo-sqlite');
  const db = await SQLite.openDatabaseAsync(`codelab-offline-${Date.now()}`);
  try {
    await db.execAsync('PRAGMA foreign_keys = ON;');
    if (seedSql?.trim()) {
      await db.execAsync(seedSql);
    }

    const statements = splitSqlStatements(sql);
    const results: SqlRunResult['results'] = [];

    for (const statement of statements) {
      const kw = firstKeyword(statement);
      try {
        if (kw === 'SELECT' || kw === 'WITH' || kw === 'PRAGMA' || kw === 'EXPLAIN') {
          const objects = await db.getAllAsync<Record<string, unknown>>(statement);
          const { columns, rows } = rowsToMatrix(objects);
          results.push({
            command: kw || 'SELECT',
            columns,
            rows,
            rowCount: rows.length,
          });
        } else {
          const run = await db.runAsync(statement);
          results.push({
            command: kw || 'SQL',
            rowCount: run.changes,
          });
        }
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        results.push({ command: kw || 'SQL', error: message });
      }
    }

    return {
      results,
      message: 'Offline SQLite (expo-sqlite)',
    };
  } finally {
    await db.closeAsync();
  }
}