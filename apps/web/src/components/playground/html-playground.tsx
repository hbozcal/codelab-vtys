"use client";

import { useEffect, useMemo, useState } from "react";
import Editor from "@monaco-editor/react";
import { Button } from "@/components/ui/button";

export function HtmlPlayground({ initialCode }: { initialCode: string }) {
  const [code, setCode] = useState(initialCode);
  const [srcDoc, setSrcDoc] = useState(initialCode);

  useEffect(() => {
    setCode(initialCode);
    setSrcDoc(initialCode);
  }, [initialCode]);

  const previewTitle = useMemo(() => "Canlı önizleme", []);

  return (
    <section
      aria-label="HTML CSS JS playground"
      className="grid gap-3 lg:grid-cols-2"
    >
      <div className="overflow-hidden rounded-xl border border-[var(--md-sys-color-outline)]">
        <div className="flex items-center justify-between border-b border-[var(--md-sys-color-outline)] bg-[var(--sidebar)] px-3 py-2">
          <h3 className="text-sm font-semibold">Editör</h3>
          <Button type="button" size="sm" onClick={() => setSrcDoc(code)}>
            Çalıştır
          </Button>
        </div>
        <Editor
          height="320px"
          defaultLanguage="html"
          theme="vs-dark"
          value={code}
          onChange={(v) => setCode(v ?? "")}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            wordWrap: "on",
            ariaLabel: "Kod editörü",
          }}
        />
      </div>
      <div className="overflow-hidden rounded-xl border border-[var(--md-sys-color-outline)]">
        <div className="border-b border-[var(--md-sys-color-outline)] bg-[var(--sidebar)] px-3 py-2">
          <h3 className="text-sm font-semibold">{previewTitle}</h3>
        </div>
        <iframe
          title={previewTitle}
          sandbox="allow-scripts"
          srcDoc={srcDoc}
          className="h-[320px] w-full bg-white"
        />
      </div>
    </section>
  );
}
