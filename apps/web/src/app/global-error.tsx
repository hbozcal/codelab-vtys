"use client";

import { useEffect } from "react";

export default function GlobalError({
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
    <html lang="tr">
      <body className="flex min-h-screen items-center justify-center bg-[#121212] px-4 text-white">
        <main className="max-w-md text-center">
          <h1 className="text-2xl font-bold">Uygulama hatası</h1>
          <p className="mt-3 text-neutral-300">
            Kritik bir hata oluştu ve arayüz yeniden yüklenemedi. Lütfen sayfayı
            yenileyin veya bir süre sonra tekrar deneyin.
          </p>
          <button
            type="button"
            className="mt-6 rounded-lg bg-[#026b45] px-4 py-2 font-semibold text-white hover:brightness-110"
            onClick={() => reset()}
          >
            Tekrar dene
          </button>
        </main>
      </body>
    </html>
  );
}