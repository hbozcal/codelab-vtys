"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { searchCatalog, type SearchHit } from "@/lib/search";
import { cn } from "@/lib/utils";

export function GlobalSearch({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const runSearch = useCallback((q: string) => {
    setQuery(q);
    setHits(searchCatalog(q));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if ((e.key === "/" && !typing) || (e.key === "k" && (e.ctrlKey || e.metaKey))) {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 10);
      return () => clearTimeout(t);
    }
  }, [open]);

  return (
    <>
      <button
        type="button"
        data-testid="search-open"
        className={cn(
          "inline-flex items-center gap-2 rounded-full border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] text-sm text-[var(--md-sys-color-on-surface-variant)] hover:bg-[var(--md-sys-color-surface-container-high)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)]",
          compact ? "h-9 w-9 justify-center px-0" : "h-9 px-3"
        )}
        aria-label="Ara (Ctrl+K)"
        onClick={() => setOpen(true)}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden />
        {!compact ? (
          <>
            <span className="hidden lg:inline">Ara…</span>
            <kbd className="ml-2 hidden rounded border border-[var(--md-sys-color-outline)] px-1.5 text-[10px] lg:inline">
              Ctrl+K
            </kbd>
          </>
        ) : null}
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-[80] flex items-start justify-center bg-black/60 p-4 pt-[12vh]"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Site araması"
            data-testid="search-dialog"
            className="w-full max-w-xl overflow-hidden rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] shadow-2xl"
          >
            <div className="flex items-center gap-2 border-b border-[var(--md-sys-color-outline)] px-3">
              <Search className="h-4 w-4 text-[var(--md-sys-color-on-surface-variant)]" aria-hidden />
              <input
                ref={inputRef}
                data-testid="search-input"
                className="h-12 flex-1 bg-transparent text-sm text-[var(--md-sys-color-on-surface)] outline-none placeholder:text-[var(--md-sys-color-on-surface-variant)]"
                placeholder="Ders veya konu ara (ör. join, flex)…"
                value={query}
                onChange={(e) => runSearch(e.target.value)}
                aria-autocomplete="list"
                aria-controls={listId}
              />
              <button
                type="button"
                className="rounded p-2 hover:bg-[var(--md-sys-color-surface-container-high)]"
                aria-label="Kapat"
                onClick={() => setOpen(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul id={listId} role="listbox" className="max-h-80 overflow-y-auto p-2" data-testid="search-results">
              {query && hits.length === 0 ? (
                <li className="px-3 py-4 text-sm text-[var(--md-sys-color-on-surface-variant)]">
                  Sonuç bulunamadı.
                </li>
              ) : null}
              {hits.map((hit) => (
                <li key={hit.href + hit.title} role="option" aria-selected="false">
                  <Link
                    href={hit.href}
                    className="block rounded-lg px-3 py-2 hover:bg-[var(--md-sys-color-surface-container-high)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)]"
                    onClick={() => setOpen(false)}
                  >
                    <span className="font-medium text-[var(--md-sys-color-on-surface)]">
                      {hit.title}
                    </span>
                    {hit.subtitle ? (
                      <span className="mt-0.5 block text-xs text-[var(--md-sys-color-on-surface-variant)]">
                        {hit.subtitle}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </>
  );
}
