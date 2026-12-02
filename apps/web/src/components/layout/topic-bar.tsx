"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { topicBarItems } from "@/lib/catalog/navigation";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function TopicBar() {
  const pathname = usePathname();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateArrows = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateArrows();
    const el = scrollerRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, []);

  const scrollBy = (dx: number) => {
    scrollerRef.current?.scrollBy({ left: dx, behavior: "smooth" });
  };

  return (
    <nav
      aria-label="Konu çubuğu"
      data-testid="topic-bar"
      className="border-b border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)]"
    >
      <div className="relative mx-auto flex max-w-[1600px] items-center px-1">
        <button
          type="button"
          aria-label="Sola kaydır"
          disabled={!canLeft}
          className="z-10 hidden h-8 w-8 shrink-0 items-center justify-center rounded-md disabled:opacity-30 sm:inline-flex hover:bg-[var(--md-sys-color-surface-container-high)]"
          onClick={() => scrollBy(-200)}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div
          ref={scrollerRef}
          className="flex gap-1 overflow-x-auto px-1 py-1 scrollbar-none"
          style={{ scrollbarWidth: "none" }}
        >
          {topicBarItems.map((t) => {
            const active =
              t.available &&
              (pathname === t.href || pathname?.startsWith(`${t.href}/`));
            return (
              <Link
                key={t.id}
                href={t.href}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-wide focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)]",
                  active
                    ? "bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]"
                    : "text-[var(--md-sys-color-on-surface)]/85 hover:bg-[var(--md-sys-color-surface-container-high)]"
                )}
                aria-current={active ? "page" : undefined}
              >
                {t.label}
                {!t.available ? (
                  <Badge variant="secondary" className="normal-case text-[9px] px-1.5 py-0">
                    Yakında
                  </Badge>
                ) : null}
              </Link>
            );
          })}
        </div>
        <button
          type="button"
          aria-label="Sağa kaydır"
          disabled={!canRight}
          className="z-10 hidden h-8 w-8 shrink-0 items-center justify-center rounded-md disabled:opacity-30 sm:inline-flex hover:bg-[var(--md-sys-color-surface-container-high)]"
          onClick={() => scrollBy(200)}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
