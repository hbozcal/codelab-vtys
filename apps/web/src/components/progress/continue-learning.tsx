"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ensureClientSession } from "@/lib/session-client";

type ContinuePayload = {
  track: string;
  slug: string;
  title: string;
  href: string;
};

export function ContinueLearning({ className }: { className?: string }) {
  const [item, setItem] = useState<ContinuePayload | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    ensureClientSession();
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/progress");
        if (!res.ok) return;
        const data = (await res.json()) as {
          items: unknown[];
          continue: ContinuePayload | null;
        };
        if (cancelled) return;
        if (!data.items?.length) {
          setHidden(true);
          return;
        }
        if (data.continue) setItem(data.continue);
      } catch {
        setHidden(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (hidden || !item) return null;

  return (
    <div
      className={
        className ??
        "rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-high)] p-4"
      }
      data-testid="continue-learning"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--md-sys-color-primary)]">
        Kaldığın yerden devam et
      </p>
      <p className="mt-1 font-semibold">{item.title}</p>
      <Button asChild size="sm" className="mt-3">
        <Link href={item.href}>Derse git »</Link>
      </Button>
    </div>
  );
}