import { eq, lt } from "drizzle-orm";
import { db, pgClient } from "./client";
import { sandboxSessions } from "./schema";
import { getConfig } from "@/lib/config";
import { logAbuse } from "@/lib/security/abuse-log";

const FORBIDDEN =
  /\b(drop\s+database|drop\s+schema|create\s+database|alter\s+system|copy\s+|pg_read_file|lo_import|grant\s+|revoke\s+|create\s+role|create\s+user|set\s+role|pg_sleep\s*\(\s*[5-9]\d{2,}|pg_sleep\s*\(\s*[1-9]\d{3,})\b/i;

/** İlk anahtar kelime allowlist (FORBIDDEN regex’e ek katman). */
const ALLOWED_FIRST_KEYWORDS = new Set([
  "SELECT",
  "INSERT",
  "UPDATE",
  "DELETE",
  "CREATE",
  "DROP",
  "ALTER",
  "WITH",
  "BEGIN",
  "COMMIT",
  "ROLLBACK",
  "EXPLAIN",
  "PRAGMA",
  "REPLACE",
  "ANALYZE",
]);

export function splitSqlStatements(sql: string): string[] {
  return sql
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

function stripLeadingSqlComments(fragment: string): string {
  let s = fragment.trimStart();
  while (true) {
    if (s.startsWith("--")) {
      const nl = s.indexOf("\n");
      s = (nl === -1 ? "" : s.slice(nl + 1)).trimStart();
      continue;
    }
    if (s.startsWith("/*")) {
      const end = s.indexOf("*/");
      s = (end === -1 ? "" : s.slice(end + 2)).trimStart();
      continue;
    }
    break;
  }
  return s;
}

function firstStatementKeyword(statement: string): string | null {
  const stripped = stripLeadingSqlComments(statement);
  const match = /^([A-Za-z_]+)/.exec(stripped);
  return match ? match[1]!.toUpperCase() : null;
}

function assertAllowedStatementKeywords(sql: string) {
  for (const statement of splitSqlStatements(sql)) {
    const keyword = firstStatementKeyword(statement);
    if (!keyword || !ALLOWED_FIRST_KEYWORDS.has(keyword)) {
      logAbuse({
        kind: "forbidden_sql",
        route: "/api/sql/run",
        detail: `keyword=${keyword ?? "none"}:${statement.slice(0, 80)}`,
      });
      throw new Error("Bu SQL ifadesi güvenlik nedeniyle engellendi.");
    }
  }
}

export function assertSafeSql(sql: string) {
  if (FORBIDDEN.test(sql)) {
    logAbuse({
      kind: "forbidden_sql",
      route: "/api/sql/run",
      detail: sql.slice(0, 120),
    });
    throw new Error("Bu SQL ifadesi güvenlik nedeniyle engellendi.");
  }
  assertAllowedStatementKeywords(sql);
}

function schemaNameFor(sessionId: string) {
  return `sandbox_${sessionId.replace(/-/g, "").slice(0, 16)}`;
}

function roleNameFor(sessionId: string) {
  return `r_${sessionId.replace(/-/g, "").slice(0, 12)}`;
}

/**
 * Varsayım: DB kullanıcısı CREATE ROLE yetkisine sahip değilse
 * yalnızca şema izolasyonu + SET LOCAL kotaları uygulanır.
 * Gerçek cgroup CPU kotası Docker seviyesinde ayrı yönetilir.
 */
export async function ensureSandboxSchema(sessionId: string): Promise<{
  schemaName: string;
  roleName: string | null;
}> {
  const schemaName = schemaNameFor(sessionId);
  const roleName = roleNameFor(sessionId);

  const existing = await db
    .select()
    .from(sandboxSessions)
    .where(eq(sandboxSessions.id, sessionId))
    .limit(1);

  if (existing.length === 0) {
    await pgClient.unsafe(`CREATE SCHEMA IF NOT EXISTS "${schemaName}"`);

    let createdRole: string | null = null;
    try {
      await pgClient.unsafe(
        `DO $$ BEGIN
          CREATE ROLE "${roleName}" NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE;
        EXCEPTION WHEN duplicate_object THEN NULL;
        END $$;`
      );
      await pgClient.unsafe(
        `GRANT USAGE, CREATE ON SCHEMA "${schemaName}" TO "${roleName}"`
      );
      await pgClient.unsafe(
        `ALTER DEFAULT PRIVILEGES IN SCHEMA "${schemaName}" GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO "${roleName}"`
      );
      createdRole = roleName;
    } catch {
      createdRole = null;
    }

    await db.insert(sandboxSessions).values({
      id: sessionId,
      schemaName,
    });

    return { schemaName, roleName: createdRole };
  }

  await db
    .update(sandboxSessions)
    .set({ lastUsedAt: new Date() })
    .where(eq(sandboxSessions.id, sessionId));

  return { schemaName, roleName };
}

export interface SqlRunResult {
  columns: string[];
  rows: Record<string, unknown>[];
  rowCount: number;
  command?: string;
}

export async function runInSandbox(
  sessionId: string,
  sql: string
): Promise<SqlRunResult[]> {
  assertSafeSql(sql);
  const cfg = getConfig();
  const { schemaName } = await ensureSandboxSchema(sessionId);

  const statements = splitSqlStatements(sql);

  if (statements.length > 20) {
    throw new Error("Tek istekte en fazla 20 SQL ifadesi çalıştırılabilir.");
  }

  const results: SqlRunResult[] = [];

  await pgClient.begin(async (tx) => {
    await tx.unsafe(`SET LOCAL search_path TO "${schemaName}", public`);
    await tx.unsafe(
      `SET LOCAL statement_timeout = '${cfg.SANDBOX_STATEMENT_TIMEOUT_MS}'`
    );
    await tx.unsafe(`SET LOCAL work_mem = '${cfg.SANDBOX_WORK_MEM}'`);
    await tx.unsafe(
      `SET LOCAL temp_file_limit = '${cfg.SANDBOX_TEMP_FILE_LIMIT}'`
    );
    // Varsayım: idle_in_transaction_session_timeout uzun transaction'ları keser
    await tx.unsafe(`SET LOCAL idle_in_transaction_session_timeout = '8000'`);

    for (const statement of statements) {
      const res = await tx.unsafe(statement);
      const rows = Array.isArray(res) ? (res as Record<string, unknown>[]) : [];
      const columns = rows.length > 0 ? Object.keys(rows[0] as object) : [];
      results.push({
        columns,
        rows,
        rowCount: rows.length,
      });
    }
  });

  return results;
}

/** TTL aşılmış sandbox şemalarını temizle */
export async function cleanupExpiredSandboxes(now = new Date()) {
  const cfg = getConfig();
  const cutoff = new Date(now.getTime() - cfg.SANDBOX_TTL_HOURS * 3600_000);

  const expired = await db
    .select()
    .from(sandboxSessions)
    .where(lt(sandboxSessions.lastUsedAt, cutoff));

  let dropped = 0;
  for (const row of expired) {
    try {
      await pgClient.unsafe(
        `DROP SCHEMA IF EXISTS "${row.schemaName}" CASCADE`
      );
      const role = roleNameFor(row.id);
      try {
        await pgClient.unsafe(`DROP ROLE IF EXISTS "${role}"`);
      } catch {
        /* rol yoksa geç */
      }
      await db.delete(sandboxSessions).where(eq(sandboxSessions.id, row.id));
      dropped += 1;
    } catch (e) {
      console.error("[sandbox-cleanup]", row.schemaName, e);
    }
  }
  return { scanned: expired.length, dropped };
}
