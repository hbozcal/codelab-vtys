"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 py-16 text-center"
    >
      <h1 className="text-2xl font-bold">Bir şeyler ters gitti</h1>
      <p className="mt-3 text-[var(--md-sys-color-on-surface-variant)]">
        Sayfa yüklenirken beklenmeyen bir hata oluştu. Bağlantınızı kontrol edip tekrar
        deneyebilirsiniz.
      </p>
      {error.digest ? (
        <p className="mt-2 font-mono text-xs text-[var(--md-sys-color-on-surface-variant)]">
          Kod: {error.digest}
        </p>
      ) : null}
      <Button type="button" className="mt-6" onClick={() => reset()}>
        Tekrar dene
      </Button>
    </main>
  );
}