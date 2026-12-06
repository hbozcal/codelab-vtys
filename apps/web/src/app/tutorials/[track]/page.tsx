import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLessonGroups, getLessons, getTrack } from "@/lib/lessons/data";
import { LessonSidebar } from "@/components/layout/lesson-sidebar";
import { RightRail } from "@/components/layout/right-rail";
import { Breadcrumb } from "@/components/layout/breadcrumb";
import { Button } from "@/components/ui/button";
import { ContinueLearning } from "@/components/progress/continue-learning";
import type { TrackId } from "@/lib/lessons/types";

type Props = { params: Promise<{ track: string }> };

export async function generateStaticParams() {
  return [
    { track: "html" },
    { track: "css" },
    { track: "javascript" },
    { track: "sql" },
    { track: "mysql" },
    { track: "postgresql" },
    { track: "mongodb" },
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { track } = await params;
  const meta = getTrack(track);
  return { title: meta?.title ?? "Tutorial" };
}

export default async function TrackHomePage({ params }: Props) {
  const { track } = await params;
  const meta = getTrack(track);
  if (!meta) notFound();
  const lessons = getLessons(track);
  const groups = getLessonGroups(track);
  const first = lessons[0];

  return (
    <div className="mx-auto grid min-h-[calc(100vh-7rem)] max-w-[1600px] lg:grid-cols-[260px_1fr_240px]">
      <aside className="hidden lg:block">
        <LessonSidebar
          track={track as TrackId}
          groups={groups}
          currentSlug="home"
        />
      </aside>
      <main id="main-content" className="min-w-0 border-x border-[var(--md-sys-color-outline)] px-4 py-8 sm:px-8">
        <Breadcrumb
          items={[
            { href: "/", label: "Home" },
            { label: meta.title },
          ]}
        />
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Button asChild variant="outline" size="sm">
            <Link href="/">« Home</Link>
          </Button>
          {first ? (
            <Button asChild size="sm">
              <Link href={`/tutorials/${track}/${first.slug}`}>Next »</Link>
            </Button>
          ) : null}
        </div>
        <ContinueLearning className="mb-6" />
        <h1 className="text-3xl font-bold sm:text-4xl">{meta.title}</h1>
        <div
          className="mt-6 rounded-xl border border-[var(--md-sys-color-outline)] p-6"
          style={{ background: `${meta.accent}22` }}
        >
          <h2 className="text-xl font-bold">Learn {meta.label}</h2>
          <p className="mt-2 max-w-2xl text-white/90">{meta.description}</p>
          {first ? (
            <Button asChild className="mt-5">
              <Link href={`/tutorials/${track}/${first.slug}`}>
                Learn {meta.label} now »
              </Link>
            </Button>
          ) : null}
        </div>
        <ol className="mt-8 space-y-2">
          {lessons.map((l, i) => (
            <li key={l.slug}>
              <Link
                href={`/tutorials/${track}/${l.slug}`}
                className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-[var(--md-sys-color-surface-container)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)]"
              >
                <span className="w-6 text-sm text-[var(--md-sys-color-on-surface-variant)]">
                  {i + 1}.
                </span>
                <span className="font-medium">{l.title}</span>
              </Link>
            </li>
          ))}
        </ol>
      </main>
      <RightRail trackLabel={meta.label} showDbLab={track === "sql"} />
    </div>
  );
}
