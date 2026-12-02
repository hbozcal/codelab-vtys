"use client";

import { Button } from "@/components/ui/button";
import { downloadText, rowsToCsv, rowsToJson } from "@/lib/sql/export";

export function ResultGrid({
  columns,
  rows,
  caption,
}: {
  columns: string[];
  rows: Record<string, unknown>[];
  caption?: string;
}) {
  if (!columns.length) {
    return (
      <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]" role="status">
        Sonuç satırı yok (komut başarıyla çalışmış olabilir).
      </p>
    );
  }

  function exportCsv() {
    downloadText(
      "query-result.csv",
      rowsToCsv(columns, rows),
      "text/csv;charset=utf-8"
    );
  }

  function exportJson() {
    downloadText(
      "query-result.json",
      rowsToJson(columns, rows),
      "application/json;charset=utf-8"
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" onClick={exportCsv}>
          CSV indir
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={exportJson}>
          JSON indir
        </Button>
      </div>
      <div className="overflow-x-auto rounded-lg border border-[var(--md-sys-color-outline)]">
        <table className="min-w-full border-collapse text-left text-sm">
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead className="bg-[var(--md-sys-color-surface-container-high)]">
            <tr>
              {columns.map((c) => (
                <th key={c} scope="col" className="px-3 py-2 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={i}
                className="border-t border-[var(--md-sys-color-outline)] odd:bg-[var(--md-sys-color-surface)] even:bg-[var(--md-sys-color-surface-container)]"
              >
                {columns.map((c) => (
                  <td key={c} className="px-3 py-2 font-mono text-xs">
                    {row[c] === null || row[c] === undefined
                      ? "NULL"
                      : String(row[c])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
