import Link from "next/link";
import type { Lesson } from "@/lib/lessons/types";
import { cn } from "@/lib/utils";

export function LessonSidebar({
  track,
  lessons,
  currentSlug,
}: {
  track: string;
  lessons: Lesson[];
  currentSlug?: string;
}) {
  return (
    <nav
      aria-label="Ders listesi"
      className="h-full overflow-y-auto border-r border-[var(--md-sys-color-outline)] bg-[var(--sidebar)] p-3"
    >
      <p className="mb-2 px-2 text-xs font-bold uppercase tracking-wider text-[var(--md-sys-color-on-surface-variant)]">
        {track} tutorial
      </p>
      <ul className="space-y-0.5">
        {lessons.map((lesson) => {
          const active = lesson.slug === currentSlug;
          return (
            <li key={lesson.slug}>
              <Link
                href={`/tutorials/${track}/${lesson.slug}`}
                className={cn(
                  "block rounded-md px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)]",
                  active
                    ? "bg-[var(--md-sys-color-surface-container-high)] font-semibold text-white"
                    : "text-white/80 hover:bg-[var(--md-sys-color-surface-container)]"
                )}
                aria-current={active ? "page" : undefined}
              >
                {lesson.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
