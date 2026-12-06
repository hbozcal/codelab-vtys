"use client";

import { useCallback, useEffect, useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ensureClientSession } from "@/lib/session-client";

type Props = {
  track: string;
  slug: string;
};

export function MarkComplete({ track, slug }: Props) {
  const [completed, setCompleted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    ensureClientSession();
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/progress");
        if (!res.ok) return;
        const data = (await res.json()) as {
          items: { track: string; slug: string; completedAt: string | null }[];
        };
        if (cancelled) return;
        const hit = data.items.find(
          (i) => i.track === track && i.slug === slug && i.completedAt
        );
        if (hit) setCompleted(true);
      } catch {
        /* çevrimdışı veya DB yok */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [track, slug]);

  const mark = useCallback(async () => {
    setBusy(true);
    setError(null);
    ensureClientSession();
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ track, slug, completed: true }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Kayıt başarısız");
      }
      setCompleted(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Kayıt başarısız");
    } finally {
      setBusy(false);
    }
  }, [track, slug]);

  return (
    <div className="mt-8 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] p-4 print:hidden">
      {completed ? (
        <p className="flex items-center gap-2 text-sm font-medium text-[var(--md-sys-color-primary)]">
          <Check className="h-4 w-4" aria-hidden />
          Bu ders tamamlandı olarak işaretlendi.
        </p>
      ) : (
        <>
          <Button
            type="button"
            size="sm"
            onClick={() => void mark()}
            disabled={busy}
            data-testid="mark-lesson-complete"
          >
            {busy ? "Kaydediliyor…" : "Dersi tamamladım"}
          </Button>
          <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
            İlerlemeniz tarayıcı oturumunuzla saklanır.
          </p>
        </>
      )}
      {error ? (
        <p className="w-full text-sm text-red-400" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}