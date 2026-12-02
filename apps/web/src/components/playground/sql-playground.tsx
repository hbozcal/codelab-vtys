"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Editor from "@monaco-editor/react";
import type { Database } from "sql.js";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ResultGrid } from "./result-grid";
import { cn } from "@/lib/utils";

type Engine = "sqlite" | "postgres";

function getSessionId(): string {
  if (typeof window === "undefined") return "";
  const key = "codelab_session";
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  document.cookie = `${key}=${id}; path=/; max-age=2592000; SameSite=Lax`;
  return id;
}

async function loadSqlJs() {
  const initSqlJs = (await import("sql.js")).default;
  const wasmRes = await fetch("/sql-wasm/sql-wasm.wasm");
  if (!wasmRes.ok) {
    throw new Error(`sql.js wasm yüklenemedi (${wasmRes.status})`);
  }
  const wasmBinary = await wasmRes.arrayBuffer();
  return initSqlJs({ wasmBinary });
}

export function SqlPlayground({
  initialCode,
  seedSql = "",
}: {
  initialCode: string;
  seedSql?: string;
}) {
  const [engine, setEngine] = useState<Engine>("sqlite");
  const [code, setCode] = useState(initialCode);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("");
  const [results, setResults] = useState<
    { columns: string[]; rows: Record<string, unknown>[] }[]
  >([]);
  const [ready, setReady] = useState(false);
  const dbRef = useRef<Database | null>(null);

  const bootSqlite = useCallback(async (seed: string) => {
    const SQL = await loadSqlJs();
    const db = new SQL.Database();
    if (seed.trim()) {
      db.run(seed);
    }
    dbRef.current = db;
    setReady(true);
  }, []);

  useEffect(() => {
    setCode(initialCode);
    setResults([]);
    setError(null);
    setReady(false);
    void bootSqlite(seedSql).catch((e: Error) => {
      setError(e.message);
    });
    return () => {
      dbRef.current?.close();
      dbRef.current = null;
    };
  }, [initialCode, seedSql, bootSqlite]);

  async function runSqlite() {
    setError(null);
    if (!dbRef.current) {
      setError("SQLite henüz hazır değil.");
      return;
    }
    try {
      const db = dbRef.current;
      const exec = db.exec(code);
      if (!exec.length) {
        setResults([{ columns: [], rows: [] }]);
        setStatus("Komut çalıştı (dönen satır yok).");
        return;
      }
      setResults(
        exec.map((r) => ({
          columns: r.columns,
          rows: r.values.map((vals) => {
            const row: Record<string, unknown> = {};
            r.columns.forEach((c, i) => {
              row[c] = vals[i];
            });
            return row;
          }),
        }))
      );
      setStatus(`${exec.length} sonuç kümesi`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "SQLite hatası");
      setResults([]);
    }
  }

  async function runPostgres() {
    setError(null);
    setStatus("PostgreSQL çalışıyor…");
    try {
      const res = await fetch("/api/sql/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sql: code,
          sessionId: getSessionId(),
          seedSql: seedSql || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sunucu hatası");
      setResults(data.results ?? []);
      setStatus(data.message || "PostgreSQL tamam");
    } catch (e) {
      setError(e instanceof Error ? e.message : "PostgreSQL hatası");
      setResults([]);
    }
  }

  async function onRun() {
    if (engine === "sqlite") await runSqlite();
    else await runPostgres();
  }

  async function applyScript(script: string) {
    setCode(script);
    if (engine === "sqlite") {
      dbRef.current?.close();
      await bootSqlite(script);
      setStatus("Şema SQLite’a yüklendi. SELECT deneyin.");
      setResults([]);
    } else {
      setStatus("Script editöre alındı. Run ile PostgreSQL’e uygulayın.");
    }
  }

  return (
    <section aria-label="SQL playground" className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
          Motor:
        </span>
        <div role="group" aria-label="SQL motoru seçimi" className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant={engine === "sqlite" ? "default" : "outline"}
            aria-pressed={engine === "sqlite"}
            onClick={() => setEngine("sqlite")}
          >
            Hızlı (SQLite)
          </Button>
          <Button
            type="button"
            size="sm"
            variant={engine === "postgres" ? "default" : "outline"}
            aria-pressed={engine === "postgres"}
            onClick={() => setEngine("postgres")}
          >
            Gerçek (PostgreSQL)
          </Button>
        </div>
        <span
          data-testid={
            engine === "postgres" || ready ? "sql-engine-ready" : "sql-engine-loading"
          }
        >
          <Badge
            variant="secondary"
            className={cn(!ready && engine === "sqlite" && "opacity-60")}
          >
            {engine === "sqlite"
              ? ready
                ? "SQLite hazır"
                : "Yükleniyor…"
              : "API sandbox"}
          </Badge>
        </span>
        <Button
          type="button"
          size="sm"
          className="ml-auto"
          data-testid="sql-run"
          onClick={() => void onRun()}
        >
          Run »
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--md-sys-color-outline)]">
        <Editor
          height="260px"
          defaultLanguage="sql"
          theme="vs-dark"
          value={code}
          onChange={(v) => setCode(v ?? "")}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            wordWrap: "on",
            ariaLabel: "SQL editörü",
          }}
        />
      </div>

      {error ? (
        <p
          data-testid="sql-error"
          className="rounded-md border border-[var(--md-sys-color-error)] bg-[#3a1515] px-3 py-2 text-sm text-[#ffc9c9]"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      {status ? (
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]" role="status">
          {status}
        </p>
      ) : null}

      <div className="space-y-4" aria-live="polite">
        {results.map((r, i) => (
          <ResultGrid
            key={i}
            columns={r.columns}
            rows={r.rows}
            caption={`Sorgu sonucu ${i + 1}`}
          />
        ))}
      </div>

      {/* exposed for DB Lab via custom event */}
      <span className="hidden" data-sql-apply-bridge />
      <SqlApplyBridge onApply={(s) => void applyScript(s)} />
    </section>
  );
}

function SqlApplyBridge({ onApply }: { onApply: (script: string) => void }) {
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === "string") onApply(detail);
    };
    window.addEventListener("codelab:apply-sql", handler);
    return () => window.removeEventListener("codelab:apply-sql", handler);
  }, [onApply]);
  return null;
}
