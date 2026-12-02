"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import type { LessonSectionGroup } from "@/lib/lessons/types";
import { cn } from "@/lib/utils";

export function LessonSidebar({
  track,
  groups,
  currentSlug,
}: {
  track: string;
  groups: LessonSectionGroup[];
  currentSlug?: string;
}) {
  const activeRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [currentSlug]);

  return (
    <nav
      aria-label="Ders listesi"
      data-testid="lesson-sidebar"
      className="sticky top-[7.25rem] h-[calc(100vh-7.5rem)] overflow-y-auto border-r border-[var(--md-sys-color-outline)] bg-[var(--sidebar)] p-3"
    >
      <p className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
        {track} tutorial
      </p>
      {groups.map((g) => (
        <div key={g.section} className="mb-3">
          <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--md-sys-color-primary)]">
            {g.section}
          </p>
          <ul className="space-y-0.5">
            {g.lessons.map((lesson) => {
              const active = lesson.slug === currentSlug;
              return (
                <li key={lesson.slug}>
                  <Link
                    ref={active ? activeRef : undefined}
                    href={`/tutorials/${track}/${lesson.slug}`}
                    className={cn(
                      "block rounded-md px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)]",
                      active
                        ? "bg-[var(--md-sys-color-surface-container-high)] font-semibold text-[var(--md-sys-color-on-surface)]"
                        : "text-[var(--md-sys-color-on-surface)]/80 hover:bg-[var(--md-sys-color-surface-container)]"
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    {lesson.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
