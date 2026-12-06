import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  allLessonParams,
  getAdjacent,
  getLessonGroups,
  getLessonRecord,
  getTrack,
} from "@/lib/lessons/data";
import { LessonSidebar } from "@/components/layout/lesson-sidebar";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { LessonToc } from "@/components/layout/lesson-toc";
import { RightRail } from "@/components/layout/right-rail";
import { TryIt } from "@/components/playground/try-it";
import { LessonMdx } from "@/components/mdx/lesson-mdx";
import { CodeBlock } from "@/components/mdx/code-block";
import { Button } from "@/components/ui/button";
import { MarkComplete } from "@/components/progress/mark-complete";
import { TutorPanel } from "@/components/ai/tutor-panel";
import { featureFlags } from "@/lib/feature-flags";
import type { TrackId } from "@/lib/lessons/types";

type Props = { params: Promise<{ track: string; slug: string }> };

export function generateStaticParams() {
  return allLessonParams();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { track, slug } = await params;
  const lesson = getLessonRecord(track, slug);
  return { title: lesson?.title ?? "Ders" };
}

export default async function LessonPage({ params }: Props) {
  const { track, slug } = await params;
  const meta = getTrack(track);
  const record = getLessonRecord(track, slug);
  if (!meta || !record) notFound();

  const groups = getLessonGroups(track);
  const { prev, next } = getAdjacent(track, slug);

  return (
    <div className="mx-auto grid min-h-[calc(100vh-7rem)] max-w-[1600px] lg:grid-cols-[260px_1fr_240px]">
      <aside className="hidden lg:block print:hidden">
        <LessonSidebar
          track={track as TrackId}
          groups={groups}
          currentSlug={slug}
        />
      </aside>

      <main
        id="main-content"
        className="min-w-0 border-x border-[var(--md-sys-color-outline)] px-4 py-8 sm:px-8 print:border-0"
      >
        <div className="print:hidden">
          <Breadcrumb
            items={[
              { href: "/", label: "Home" },
              { href: `/tutorials/${track}`, label: meta.label },
              { label: record.title },
            ]}
          />
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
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

        <div className="lg:hidden print:hidden">
          <LessonToc hasExample={!!record.example} hasTryIt={!!record.tryIt} />
        </div>

        <header id="lesson-intro">
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
            {record.section} · ~{record.duration} dk
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">{record.title}</h1>
          <p className="mt-2 text-[var(--md-sys-color-on-surface-variant)]">{record.summary}</p>
        </header>

        <div id="lesson-body" className="mt-6">
          <LessonMdx source={record.rawContent} />
        </div>

        {record.example ? (
          <section className="mt-8 print:break-inside-avoid" aria-labelledby="example-heading">
            <h2 id="example-heading" className="text-lg font-bold">
              Örnek (frontmatter): {record.example.title}
            </h2>
            <CodeBlock lang={record.example.lang} title={record.example.title}>
              {record.example.code}
            </CodeBlock>
          </section>
        ) : null}

        {record.tryIt ? (
          <section
            className="mt-10 space-y-3 print:hidden"
            aria-labelledby="tryit-heading"
          >
            <h2 id="tryit-heading" className="text-xl font-bold">
              Try it Yourself »
            </h2>
            <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
              Kodu düzenleyip çalıştırın. SQL derslerinde Hızlı (SQLite) veya Gerçek (PostgreSQL)
              motorunu seçebilirsiniz.
            </p>
            <TryIt config={record.tryIt} track={track} slug={slug} />
          </section>
        ) : null}

        <MarkComplete track={track} slug={slug} />

        {next ? (
          <p className="mt-10 print:hidden">
            <Link
              href={`/tutorials/${track}/${next.slug}`}
              className="font-semibold text-[var(--md-sys-color-primary)] hover:underline"
            >
              Sonraki ders: {next.title} »
            </Link>
          </p>
        ) : null}
      </main>

      <div className="hidden lg:block print:hidden">
        <div className="p-4">
          <LessonToc hasExample={!!record.example} hasTryIt={!!record.tryIt} />
        </div>
        <RightRail trackLabel={meta.label} showDbLab={track === "sql"} />
      </div>

      <TutorPanel
        track={track}
        slug={slug}
        lessonTitle={record.title}
        enabled={featureFlags.aiTutor}
      />
    </div>
  );
}
