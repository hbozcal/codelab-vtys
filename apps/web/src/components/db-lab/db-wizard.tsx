"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ResultGrid } from "@/components/playground/result-grid";
import { SqlPlayground } from "@/components/playground/sql-playground";

interface GenerateResult {
  tableName: string;
  ddl: string;
  dml: string;
  fullScript: string;
  columns: { name: string; type: string; kind: string }[];
  previewRows: Record<string, string | number>[];
}

export function DbWizard() {
  const [tableName, setTableName] = useState("ornek_tablo");
  const [numericCount, setNumericCount] = useState(2);
  const [textCount, setTextCount] = useState(2);
  const [rowCount, setRowCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<GenerateResult | null>(null);

  async function onGenerate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/db/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tableName, numericCount, textCount, rowCount }),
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

  function downloadScript() {
    if (!result) return;
    const blob = new Blob([result.fullScript], { type: "text/sql;charset=utf-8" });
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
    document.getElementById("db-lab-playground")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Otomatik veritabanı sihirbazı</CardTitle>
          <CardDescription>
            Sayısal ve metinsel alan adetlerini girin; örnek verilerle CREATE TABLE + INSERT
            üretilecektir. Sonucu SQLite veya PostgreSQL playground’a uygulayabilirsiniz.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onGenerate} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
            <div className="sm:col-span-2 lg:col-span-4">
              <Button
                type="submit"
                disabled={loading}
                size="lg"
                data-testid="db-lab-generate"
              >
                {loading ? "Üretiliyor…" : "Veritabanını üret"}
              </Button>
            </div>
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
          </div>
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
          <div>
            <h3 className="mb-2 text-sm font-semibold">Önizleme tablosu</h3>
            <ResultGrid
              columns={result.columns.map((c) => c.name)}
              rows={result.previewRows}
              caption={`${result.tableName} örnek veriler`}
            />
          </div>
        </div>
      ) : null}

      <section id="db-lab-playground" className="space-y-3" aria-label="DB Lab playground">
        <h2 className="text-xl font-bold">Dene: hibrit SQL playground</h2>
        <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
          Üretilen scripti yükledikten sonra SELECT çalıştırın. Motor: Hızlı SQLite veya Gerçek
          PostgreSQL.
        </p>
        <SqlPlayground
          initialCode={
            result
              ? `SELECT * FROM ${result.tableName};`
              : "SELECT 'Önce yukarıdan bir tablo üretin' AS ipucu;"
          }
          seedSql={result?.fullScript ?? ""}
        />
      </section>
    </div>
  );
}
