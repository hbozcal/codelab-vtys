"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { megaMenuCategories } from "@/lib/catalog/navigation";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function TutorialsMegaMenu() {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);
  const btnId = useId();
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        id={btnId}
        data-testid="tutorials-mega-trigger"
        className={cn(
          "inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm text-[var(--md-sys-color-on-surface)]/90 hover:bg-[var(--md-sys-color-surface-container-high)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)]",
          open && "bg-[var(--md-sys-color-surface-container-high)]"
        )}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        {t("tutorials")}
        <ChevronDown className="h-3.5 w-3.5" aria-hidden />
      </button>
      {open ? (
        <div
          id={panelId}
          role="menu"
          aria-labelledby={btnId}
          data-testid="tutorials-mega-panel"
          className="absolute left-0 top-full z-50 mt-1 w-[min(92vw,720px)] rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] p-4 shadow-xl"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {megaMenuCategories.map((cat) => (
              <div key={cat.id}>
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
                  {cat.title}
                </p>
                <ul className="space-y-1">
                  {cat.topics.map((topic) => (
                    <li key={topic.id}>
                      <Link
                        role="menuitem"
                        href={topic.href}
                        className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-[var(--md-sys-color-surface-container-high)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)]"
                        onClick={() => setOpen(false)}
                      >
                        <span>{topic.label}</span>
                        {!topic.available ? (
                          <Badge variant="secondary" className="text-[10px]">
                            {t("comingSoon")}
                          </Badge>
                        ) : null}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
