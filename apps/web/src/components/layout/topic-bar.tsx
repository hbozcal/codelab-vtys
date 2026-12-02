"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { tracks } from "@/lib/lessons/data";
import { cn } from "@/lib/utils";

export function TopicBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Konu çubuğu"
      className="border-b border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)]"
    >
      <div className="mx-auto flex max-w-[1600px] gap-1 overflow-x-auto px-2 py-1">
        {tracks.map((t) => {
          const href = `/tutorials/${t.id}`;
          const active = pathname?.startsWith(href);
          return (
            <Link
              key={t.id}
              href={href}
              className={cn(
                "whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-wide focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)]",
                active
                  ? "bg-[var(--md-sys-color-primary)] text-[var(--md-sys-color-on-primary)]"
                  : "text-white/85 hover:bg-[var(--md-sys-color-surface-container-high)]"
              )}
              aria-current={active ? "page" : undefined}
            >
              {t.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
