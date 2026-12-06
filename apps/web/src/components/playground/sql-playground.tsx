"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";

const Editor = dynamic(
  () => import("@monaco-editor/react").then((m) => m.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[12rem] items-center justify-center text-sm text-[var(--md-sys-color-on-surface-variant)]">
        Editör yükleniyor…
      </div>
    ),
  }
);
import type { Database } from "sql.js";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ResultGrid } from "./result-grid";
import { cn } from "@/lib/utils";
import { SAMPLE_DATABASES } from "@/lib/sql/sample-databases";

type Engine = "sqlite" | "postgres";

type HistoryItem = {
  id: string;
  sql: string;
  at: string;
  engine: Engine;
};

const HISTORY_KEY = "codelab_sql_history";

function getSessionId(): string {
  if (typeof window === "undefined") return "";
  const key = "codelab_session";
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
    document.cookie = `${key}=${id}; path=/; max-age=2592000; SameSite=Lax`;
  }
  document.cookie = `${key}=${id}; path=/; max-age=2592000; SameSite=Lax`;
  return id;
}

function readHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as HistoryItem[];
  } catch {
    return [];
  }
}

function pushHistory(item: HistoryItem) {
  const next = [item, ...readHistory().filter((h) => h.sql !== item.sql)].slice(
    0,
    20
  );
  localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  return next;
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
  const [history, setHistory] = useState<HistoryItem[]>([]);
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
    setHistory(readHistory());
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

  function remember(sql: string) {
    const item: HistoryItem = {
      id: crypto.randomUUID(),
      sql,
      at: new Date().toISOString(),
      engine,
    };
    setHistory(pushHistory(item));
  }

  async function runSqlite(sql = code) {
    setError(null);
    if (!dbRef.current) {
      setError("SQLite henüz hazır değil.");
      return;
    }
    try {
      const db = dbRef.current;
      const exec = db.exec(sql);
      remember(sql);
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

  async function runPostgres(sql = code) {
    setError(null);
    setStatus("PostgreSQL çalışıyor…");
    try {
      const res = await fetch("/api/sql/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sql,
          sessionId: getSessionId(),
          seedSql: seedSql || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Sunucu hatası");
      remember(sql);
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

  function loadSample(id: string) {
    const sample = SAMPLE_DATABASES.find((s) => s.id === id);
    if (!sample) return;
    void applyScript(sample.script).then(() => setCode(sample.starterQuery));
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
        <div className="flex flex-wrap gap-2">
          {SAMPLE_DATABASES.map((s) => (
            <Button
              key={s.id}
              type="button"
              size="sm"
              variant="outline"
              onClick={() => loadSample(s.id)}
            >
              {s.title}
            </Button>
          ))}
        </div>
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

      {history.length ? (
        <details className="rounded-lg border border-[var(--md-sys-color-outline)] p-3">
          <summary className="cursor-pointer text-sm font-medium">
            Sorgu geçmişi ({history.length})
          </summary>
          <ul className="mt-2 space-y-2">
            {history.map((h) => (
              <li key={h.id} className="flex flex-wrap items-center gap-2">
                <code className="max-w-full flex-1 truncate text-xs opacity-80">
                  {h.sql.replace(/\s+/g, " ").slice(0, 120)}
                </code>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setCode(h.sql);
                    setEngine(h.engine);
                  }}
                >
                  Yükle
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setCode(h.sql);
                    setEngine(h.engine);
                    void (h.engine === "sqlite"
                      ? runSqlite(h.sql)
                      : runPostgres(h.sql));
                  }}
                >
                  Tekrar çalıştır
                </Button>
              </li>
            ))}
          </ul>
        </details>
      ) : null}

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
