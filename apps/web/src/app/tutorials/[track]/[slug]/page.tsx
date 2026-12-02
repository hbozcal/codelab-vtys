import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAdjacent,
  getLesson,
  getLessonGroups,
  getTrack,
  lessons,
} from "@/lib/lessons/data";
import { LessonSidebar } from "@/components/layout/lesson-sidebar";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { LessonToc } from "@/components/layout/lesson-toc";
import { RightRail } from "@/components/layout/right-rail";
import { TryIt } from "@/components/playground/try-it";
import { Button } from "@/components/ui/button";
import type { TrackId } from "@/lib/lessons/types";

type Props = { params: Promise<{ track: string; slug: string }> };

export function generateStaticParams() {
  return lessons.map((l) => ({ track: l.track, slug: l.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { track, slug } = await params;
  const lesson = getLesson(track, slug);
  return { title: lesson?.title ?? "Ders" };
}

export default async function LessonPage({ params }: Props) {
  const { track, slug } = await params;
  const meta = getTrack(track);
  const lesson = getLesson(track, slug);
  if (!meta || !lesson) notFound();

  const groups = getLessonGroups(track);
  const { prev, next } = getAdjacent(track, slug);

  return (
    <div className="mx-auto grid min-h-[calc(100vh-7rem)] max-w-[1600px] lg:grid-cols-[260px_1fr_240px]">
      <aside className="hidden lg:block">
        <LessonSidebar
          track={track as TrackId}
          groups={groups}
          currentSlug={slug}
        />
      </aside>

      <main
        id="main-content"
        className="min-w-0 border-x border-[var(--md-sys-color-outline)] px-4 py-8 sm:px-8"
      >
        <Breadcrumb
          items={[
            { href: "/", label: "Home" },
            { href: `/tutorials/${track}`, label: meta.label },
            { label: lesson.title },
          ]}
        />

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="outline" size="sm">
            <Link
              href={prev ? `/tutorials/${track}/${prev.slug}` : `/tutorials/${track}`}
              data-testid="lesson-prev"
            >
              « {prev ? prev.title : "Home"}
            </Link>
          </Button>
          {next ? (
            <Button asChild size="sm">
              <Link href={`/tutorials/${track}/${next.slug}`} data-testid="lesson-next">
                Next »
              </Link>
            </Button>
          ) : (
            <Button asChild size="sm" variant="secondary">
              <Link href="/db-lab">DB Lab »</Link>
            </Button>
          )}
        </div>

        <div className="lg:hidden">
          <LessonToc hasExample={!!lesson.example} hasTryIt={!!lesson.tryIt} />
        </div>

        <h1 id="lesson-intro" className="text-3xl font-bold tracking-tight">
          {lesson.title}
        </h1>
        <p className="mt-2 text-[var(--md-sys-color-on-surface-variant)]">{lesson.summary}</p>

        <article id="lesson-body" className="prose-lesson mt-6">
          {lesson.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </article>

        {lesson.example ? (
          <section className="mt-8" aria-labelledby="example-heading">
            <h2 id="example-heading" className="text-lg font-bold">
              Örnek: {lesson.example.title}
            </h2>
            <pre className="mt-3 overflow-x-auto rounded-lg bg-[var(--sidebar)] p-4 text-sm">
              <code>{lesson.example.code}</code>
            </pre>
          </section>
        ) : null}

        {lesson.tryIt ? (
          <section className="mt-10 space-y-3" aria-labelledby="tryit-heading">
            <h2 id="tryit-heading" className="text-xl font-bold">
              Try it Yourself »
            </h2>
            <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
              Kodu düzenleyip çalıştırın. SQL derslerinde Hızlı (SQLite) veya Gerçek (PostgreSQL)
              motorunu seçebilirsiniz.
            </p>
            <TryIt config={lesson.tryIt} />
          </section>
        ) : null}
      </main>

      <div className="hidden lg:block">
        <div className="p-4">
          <LessonToc hasExample={!!lesson.example} hasTryIt={!!lesson.tryIt} />
        </div>
        <RightRail trackLabel={meta.label} showDbLab={track === "sql"} />
      </div>
    </div>
  );
}
