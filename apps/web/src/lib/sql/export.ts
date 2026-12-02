/** Sonuç satırlarını CSV (UTF-8 BOM) / JSON olarak dışa aktarma */

export function rowsToCsv(
  columns: string[],
  rows: Record<string, unknown>[]
): string {
  const esc = (v: unknown) => {
    if (v === null || v === undefined) return "";
    const s = String(v);
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const lines = [
    columns.map(esc).join(","),
    ...rows.map((row) => columns.map((c) => esc(row[c])).join(",")),
  ];
  // Excel TR karakterler için BOM
  return `\uFEFF${lines.join("\r\n")}`;
}

export function rowsToJson(
  columns: string[],
  rows: Record<string, unknown>[]
): string {
  return JSON.stringify(
    rows.map((row) => {
      const o: Record<string, unknown> = {};
      for (const c of columns) o[c] = row[c] ?? null;
      return o;
    }),
    null,
    2
  );
}

export function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
