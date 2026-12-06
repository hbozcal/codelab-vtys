"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Database } from "sql.js";
import { Button } from "@/components/ui/button";
import { gradeExercise } from "@/lib/exercises/grader";
import type { Exercise } from "@/lib/exercises/types";
import { cn } from "@/lib/utils";

async function loadSqlDb(setupSql: string): Promise<Database> {
  const initSqlJs = (await import("sql.js")).default;
  const wasmRes = await fetch("/sql-wasm/sql-wasm.wasm");
  if (!wasmRes.ok) throw new Error("sql.js wasm yüklenemedi");
  const wasmBinary = await wasmRes.arrayBuffer();
  const SQL = await initSqlJs({ wasmBinary });
  const db = new SQL.Database();
  db.run(setupSql);
  return db;
}

function queryToRows(db: Database, sql: string): Record<string, unknown>[] {
  const stripped = sql.trim();
  if (!stripped) return [];
  const results = db.exec(stripped);
  if (!results[0]) return [];
  const { columns, values } = results[0];
  return values.map((row) => {
    const obj: Record<string, unknown> = {};
    columns.forEach((col, i) => {
      obj[col] = row[i] as string | number | null;
    });
    return obj;
  });
}

type Props = {
  exercise: Exercise;
};

export function ExerciseRunner({ exercise }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const [blank, setBlank] = useState("");
  const [sql, setSql] = useState(
    exercise.type === "sql-assert" ? exercise.starterSql ?? "" : ""
  );
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    message: string;
  } | null>(null);
  const [sqlError, setSqlError] = useState<string | null>(null);
  const dbRef = useRef<Database | null>(null);

  useEffect(() => {
    if (exercise.type !== "sql-assert") return;
    let cancelled = false;
    (async () => {
      try {
        const db = await loadSqlDb(exercise.setupSql);
        if (!cancelled) dbRef.current = db;
      } catch (e) {
        if (!cancelled) {
          setSqlError(e instanceof Error ? e.message : "SQL motoru hazırlanamadı");
        }
      }
    })();
    return () => {
      cancelled = true;
      dbRef.current?.close();
      dbRef.current = null;
    };
  }, [exercise]);

  const submit = useCallback(() => {
    setSqlError(null);
    if (exercise.type === "multiple-choice") {
      const r = gradeExercise(exercise, {
        kind: "multiple-choice",
        selectedIndex: selected,
      });
      setFeedback({ correct: r.correct, message: r.message });
      return;
    }
    if (exercise.type === "fill-blank") {
      const r = gradeExercise(exercise, { kind: "fill-blank", answer: blank });
      setFeedback({ correct: r.correct, message: r.message });
      return;
    }
    if (exercise.type === "sql-assert") {
      const db = dbRef.current;
      if (!db) {
        setSqlError("Veritabanı henüz hazır değil.");
        return;
      }
      try {
        const rows = queryToRows(db, sql);
        const r = gradeExercise(exercise, {
          kind: "sql-assert",
          rows,
          sqlText: sql,
        });
        setFeedback({ correct: r.correct, message: r.message });
      } catch (e) {
        setSqlError(e instanceof Error ? e.message : "Sorgu hatası");
        setFeedback(null);
      }
    }
  }, [exercise, selected, blank, sql]);

  return (
    <div className="space-y-6" data-testid="exercise-runner">
      {exercise.type === "multiple-choice" ? (
        <fieldset className="space-y-3">
          <legend className="text-lg font-semibold">{exercise.question}</legend>
          {exercise.options.map((opt, i) => (
            <label
              key={opt}
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-[var(--md-sys-color-outline)] px-3 py-2 hover:bg-[var(--md-sys-color-surface-container-high)]"
            >
              <input
                type="radio"
                name="mcq"
                className="h-4 w-4"
                checked={selected === i}
                onChange={() => setSelected(i)}
              />
              <span>{opt}</span>
            </label>
          ))}
        </fieldset>
      ) : null}

      {exercise.type === "fill-blank" ? (
        <div className="space-y-3">
          <p className="text-lg font-semibold">{exercise.prompt}</p>
          <input
            type="text"
            className="w-full max-w-md rounded-lg border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-3 py-2"
            value={blank}
            onChange={(e) => setBlank(e.target.value)}
            aria-label="Cevap"
          />
        </div>
      ) : null}

      {exercise.type === "sql-assert" ? (
        <div className="space-y-3">
          <p className="text-lg font-semibold">{exercise.prompt}</p>
          <textarea
            className="min-h-[140px] w-full rounded-lg border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-3 py-2 font-mono text-sm"
            value={sql}
            onChange={(e) => setSql(e.target.value)}
            spellCheck={false}
            aria-label="SQL sorgusu"
          />
          {sqlError ? (
            <p className="text-sm text-red-400" role="alert">
              {sqlError}
            </p>
          ) : null}
        </div>
      ) : null}

      <Button type="button" onClick={submit} data-testid="exercise-submit">
        Kontrol et
      </Button>

      {feedback ? (
        <p
          className={cn(
            "rounded-lg border px-4 py-3 text-sm",
            feedback.correct
              ? "border-green-600/50 bg-green-950/30 text-green-200"
              : "border-amber-600/50 bg-amber-950/30 text-amber-100"
          )}
          role="status"
          data-testid="exercise-feedback"
        >
          {feedback.correct ? "✓ " : "✗ "}
          {feedback.message}
        </p>
      ) : null}
    </div>
  );
}