"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ResultGrid } from "@/components/playground/result-grid";
import { SqlPlayground } from "@/components/playground/sql-playground";
import { ErDiagram } from "@/components/sql/er-diagram";
import { SAMPLE_DATABASES } from "@/lib/sql/sample-databases";
import { graphFromSql, type ErGraph, type SchemaTable } from "@/lib/sql/schema-graph";
import type { SqlColumnType } from "@/lib/db-generator";

type ColDraft = {
  name: string;
  type: SqlColumnType;
  pk: boolean;
  fkTable: string;
  fkColumn: string;
};

type TableDraft = {
  name: string;
  rowCount: number;
  columns: ColDraft[];
};

interface GenerateResult {
  tableName: string;
  ddl: string;
  dml: string;
  fullScript: string;
  columns: { name: string; type: string; kind: string }[];
  previewRows: Record<string, string | number | boolean>[];
  tables: SchemaTable[];
  er: ErGraph;
}

const emptyCol = (): ColDraft => ({
  name: "col",
  type: "TEXT",
  pk: false,
  fkTable: "",
  fkColumn: "",
});

export function DbWizard() {
  const search = useSearchParams();
  const [mode, setMode] = useState<"simple" | "advanced">("simple");
  const [tableName, setTableName] = useState("ornek_tablo");
  const [numericCount, setNumericCount] = useState(2);
  const [textCount, setTextCount] = useState(2);
  const [rowCount, setRowCount] = useState(10);
  const [tables, setTables] = useState<TableDraft[]>([
    {
      name: "customers",
      rowCount: 5,
      columns: [
        { name: "id", type: "INTEGER", pk: true, fkTable: "", fkColumn: "" },
        { name: "name", type: "TEXT", pk: false, fkTable: "", fkColumn: "" },
      ],
    },
    {
      name: "orders",
      rowCount: 8,
      columns: [
        { name: "id", type: "INTEGER", pk: true, fkTable: "", fkColumn: "" },
        {
          name: "customer_id",
          type: "INTEGER",
          pk: false,
          fkTable: "customers",
          fkColumn: "id",
        },
        { name: "total", type: "REAL", pk: false, fkTable: "", fkColumn: "" },
      ],
    },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [sampleId, setSampleId] = useState(SAMPLE_DATABASES[0]?.id ?? "shop");

  useEffect(() => {
    const id = search.get("schema");
    if (!id) return;
    void (async () => {
      try {
        const res = await fetch(`/api/db/schemas/${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Şema yüklenemedi");
        setResult({
          tableName: data.tables?.[0]?.name ?? "schema",
          ddl: data.script,
          dml: "",
          fullScript: data.script,
          columns: (data.tables?.[0]?.columns ?? []).map(
            (c: { name: string; type: string }) => ({
              name: c.name,
              type: c.type,
              kind: "other",
            })
          ),
          previewRows: (data.preview as GenerateResult["previewRows"]) ?? [],
          tables: data.tables,
          er: data.er,
        });
        setShareUrl(`${window.location.origin}/db-lab?schema=${id}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Şema yükleme hatası");
      }
    })();
  }, [search]);

  const playgroundSeed = useMemo(() => result?.fullScript ?? "", [result]);

  async function onGenerate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setShareUrl(null);
    try {
      const body =
        mode === "simple"
          ? { tableName, numericCount, textCount, rowCount, seed: 42 }
          : {
              seed: 42,
              tables: tables.map((t) => ({
                name: t.name,
                rowCount: t.rowCount,
                columns: t.columns.map((c) => ({
                  name: c.name,
                  type: c.type,
                  pk: c.pk || undefined,
                  fk:
                    c.fkTable && c.fkColumn
                      ? { table: c.fkTable, column: c.fkColumn }
                      : undefined,
                })),
              })),
            };
      const res = await fetch("/api/db/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Üretim başarısız");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Hata");
    } finally {
      setLoading(false);
    }
  }

  function loadSample() {
    const sample = SAMPLE_DATABASES.find((s) => s.id === sampleId);
    if (!sample) return;
    setShareUrl(null);
    const er = graphFromSql(sample.script);
    setResult({
      tableName: sample.id,
      ddl: sample.script,
      dml: "",
      fullScript: sample.script,
      columns: (er.tables[0]?.columns ?? []).map((c) => ({
        name: c.name,
        type: c.type,
        kind: "other",
      })),
      previewRows: [],
      tables: er.tables,
      er,
    });
    window.dispatchEvent(
      new CustomEvent("codelab:apply-sql", { detail: sample.script })
    );
    document.getElementById("db-lab-playground")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  async function shareSchema() {
    if (!result) return;
    setError(null);
    try {
      const res = await fetch("/api/db/schemas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: result.tableName,
          script: result.fullScript,
          preview: result.previewRows,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Paylaşım başarısız");
      const url = `${window.location.origin}/db-lab?schema=${data.id}`;
      setShareUrl(url);
      await navigator.clipboard?.writeText(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Paylaşım hatası");
    }
  }

  function downloadScript() {
    if (!result) return;
    const blob = new Blob([result.fullScript], {
      type: "text/sql;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.tableName}.sql`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function applyToPlayground() {
    if (!result) return;
    window.dispatchEvent(
      new CustomEvent("codelab:apply-sql", { detail: result.fullScript })
    );
    document
      .getElementById("db-lab-playground")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  function updateTable(i: number, patch: Partial<TableDraft>) {
    setTables((prev) => prev.map((t, idx) => (idx === i ? { ...t, ...patch } : t)));
  }

  function updateCol(ti: number, ci: number, patch: Partial<ColDraft>) {
    setTables((prev) =>
      prev.map((t, idx) =>
        idx !== ti
          ? t
          : {
              ...t,
              columns: t.columns.map((c, j) => (j === ci ? { ...c, ...patch } : c)),
            }
      )
    );
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Hazır örnek veritabanı</CardTitle>
          <CardDescription>
            Tek tıkla Mağaza veya İK şemasını yükleyin / sıfırlayın.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-3">
          <div className="space-y-2">
            <Label htmlFor="sampleDb">Örnek set</Label>
            <select
              id="sampleDb"
              className="h-10 rounded-md border border-[var(--md-sys-color-outline)] bg-transparent px-3 text-sm"
              value={sampleId}
              onChange={(e) => setSampleId(e.target.value)}
            >
              {SAMPLE_DATABASES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>
          <Button type="button" onClick={loadSample} data-testid="db-lab-sample-load">
            Yükle / Sıfırla
          </Button>
          <p className="w-full text-sm text-[var(--md-sys-color-on-surface-variant)]">
            {SAMPLE_DATABASES.find((s) => s.id === sampleId)?.description}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Otomatik veritabanı sihirbazı</CardTitle>
          <CardDescription>
            Basit mod (alan adedi) veya gelişmiş mod (kolon adı/tip, FK, çoklu tablo).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex gap-2">
            <Button
              type="button"
              size="sm"
              variant={mode === "simple" ? "default" : "outline"}
              onClick={() => setMode("simple")}
            >
              Basit
            </Button>
            <Button
              type="button"
              size="sm"
              variant={mode === "advanced" ? "default" : "outline"}
              onClick={() => setMode("advanced")}
            >
              Gelişmiş (FK)
            </Button>
          </div>

          <form onSubmit={onGenerate} className="space-y-4">
            {mode === "simple" ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="space-y-2 sm:col-span-2 lg:col-span-1">
                  <Label htmlFor="tableName">Tablo adı</Label>
                  <Input
                    id="tableName"
                    value={tableName}
                    onChange={(e) => setTableName(e.target.value)}
                    required
                    autoComplete="off"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="numericCount">Sayısal alan adedi</Label>
                  <Input
                    id="numericCount"
                    type="number"
                    min={0}
                    max={30}
                    value={numericCount}
                    onChange={(e) => setNumericCount(Number(e.target.value))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="textCount">Metinsel alan adedi</Label>
                  <Input
                    id="textCount"
                    type="number"
                    min={0}
                    max={30}
                    value={textCount}
                    onChange={(e) => setTextCount(Number(e.target.value))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rowCount">Örnek satır</Label>
                  <Input
                    id="rowCount"
                    type="number"
                    min={1}
                    max={100}
                    value={rowCount}
                    onChange={(e) => setRowCount(Number(e.target.value))}
                    required
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {tables.map((t, ti) => (
                  <div
                    key={ti}
                    className="rounded-lg border border-[var(--md-sys-color-outline)] p-4"
                  >
                    <div className="mb-3 grid gap-3 sm:grid-cols-3">
                      <div className="space-y-2">
                        <Label>Tablo adı</Label>
                        <Input
                          value={t.name}
                          onChange={(e) => updateTable(ti, { name: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Satır</Label>
                        <Input
                          type="number"
                          min={1}
                          max={100}
                          value={t.rowCount}
                          onChange={(e) =>
                            updateTable(ti, { rowCount: Number(e.target.value) })
                          }
                        />
                      </div>
                      <div className="flex items-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            updateTable(ti, {
                              columns: [...t.columns, emptyCol()],
                            })
                          }
                        >
                          Kolon ekle
                        </Button>
                        {tables.length > 1 ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setTables((prev) => prev.filter((_, i) => i !== ti))
                            }
                          >
                            Tablo sil
                          </Button>
                        ) : null}
                      </div>
                    </div>
                    <div className="space-y-2">
                      {t.columns.map((c, ci) => (
                        <div
                          key={ci}
                          className="grid gap-2 sm:grid-cols-6"
                        >
                          <Input
                            aria-label="Kolon adı"
                            value={c.name}
                            onChange={(e) =>
                              updateCol(ti, ci, { name: e.target.value })
                            }
                          />
                          <select
                            aria-label="Tip"
                            className="h-10 rounded-md border border-[var(--md-sys-color-outline)] bg-transparent px-2 text-sm"
                            value={c.type}
                            onChange={(e) =>
                              updateCol(ti, ci, {
                                type: e.target.value as SqlColumnType,
                              })
                            }
                          >
                            {(["INTEGER", "TEXT", "REAL", "BOOLEAN", "DATE"] as const).map(
                              (ty) => (
                                <option key={ty} value={ty}>
                                  {ty}
                                </option>
                              )
                            )}
                          </select>
                          <label className="flex items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={c.pk}
                              onChange={(e) =>
                                updateCol(ti, ci, { pk: e.target.checked })
                              }
                            />
                            PK
                          </label>
                          <Input
                            placeholder="FK tablo"
                            value={c.fkTable}
                            onChange={(e) =>
                              updateCol(ti, ci, { fkTable: e.target.value })
                            }
                          />
                          <Input
                            placeholder="FK kolon"
                            value={c.fkColumn}
                            onChange={(e) =>
                              updateCol(ti, ci, { fkColumn: e.target.value })
                            }
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              updateTable(ti, {
                                columns: t.columns.filter((_, j) => j !== ci),
                              })
                            }
                          >
                            Sil
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    setTables((prev) => [
                      ...prev,
                      {
                        name: `table_${prev.length + 1}`,
                        rowCount: 5,
                        columns: [
                          {
                            name: "id",
                            type: "INTEGER",
                            pk: true,
                            fkTable: "",
                            fkColumn: "",
                          },
                        ],
                      },
                    ])
                  }
                >
                  Tablo ekle
                </Button>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              size="lg"
              data-testid="db-lab-generate"
            >
              {loading ? "Üretiliyor…" : "Veritabanını üret"}
            </Button>
          </form>
          {error ? (
            <p className="mt-4 text-sm text-[#ffc9c9]" role="alert">
              {error}
            </p>
          ) : null}
        </CardContent>
      </Card>

      {result ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={downloadScript} variant="secondary">
              SQL indir
            </Button>
            <Button type="button" onClick={applyToPlayground}>
              Playground’a yükle
            </Button>
            <Button type="button" variant="outline" onClick={() => void shareSchema()}>
              Paylaşılabilir link
            </Button>
          </div>
          {shareUrl ? (
            <p className="text-sm text-[var(--md-sys-color-primary)]" role="status">
              Link kopyalandı:{" "}
              <a className="underline" href={shareUrl}>
                {shareUrl}
              </a>
            </p>
          ) : null}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Üretilen SQL</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="max-h-80 overflow-auto rounded-lg bg-[#0f1720] p-4 text-xs text-[#d7ffe9]">
                {result.fullScript}
              </pre>
            </CardContent>
          </Card>
          {result.er?.tables?.length ? (
            <div>
              <h3 className="mb-2 text-sm font-semibold">ER diyagramı</h3>
              <ErDiagram graph={result.er} />
            </div>
          ) : null}
          {result.previewRows?.length ? (
            <div>
              <h3 className="mb-2 text-sm font-semibold">Önizleme tablosu</h3>
              <ResultGrid
                columns={result.columns.map((c) => c.name)}
                rows={result.previewRows}
                caption={`${result.tableName} örnek veriler`}
              />
            </div>
          ) : null}
        </div>
      ) : null}

      <section
        id="db-lab-playground"
        className="space-y-3"
        aria-label="DB Lab playground"
      >
        <h2 className="text-xl font-bold">Dene: hibrit SQL playground</h2>
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
          Üretilen veya örnek scripti yükledikten sonra SELECT çalıştırın. Sonuçları CSV/JSON
          indirin; sorgu geçmişi tarayıcıda saklanır.
        </p>
        <SqlPlayground
          initialCode={
            result
              ? SAMPLE_DATABASES.find((s) => s.id === result.tableName)?.starterQuery ??
                `SELECT * FROM ${result.tableName};`
              : "SELECT 'Önce yukarıdan bir tablo üretin veya örnek DB yükleyin' AS ipucu;"
          }
          seedSql={playgroundSeed}
        />
      </section>
    </div>
  );
}
