import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getExercise, loadAllExercises } from "@/lib/exercises/loader";
import { ExerciseRunner } from "@/components/exercises/exercise-runner";
import { Breadcrumb } from "@/components/layout/breadcrumb";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return loadAllExercises().map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const ex = getExercise(id);
  return { title: ex?.title ?? "Alıştırma" };
}

export default async function ExerciseDetailPage({ params }: Props) {
  const { id } = await params;
  const exercise = getExercise(id);
  if (!exercise) notFound();

  return (
    <main id="main-content" className="mx-auto max-w-[800px] px-4 py-8">
      <Breadcrumb
        items={[
          { href: "/", label: "Home" },
          { href: "/exercises", label: "Alıştırmalar" },
          { label: exercise.title },
        ]}
      />
      <p className="mt-4 text-sm uppercase tracking-wide text-[var(--md-sys-color-primary)]">
        {exercise.track} · {exercise.type}
      </p>
      <h1 className="mt-1 text-3xl font-bold">{exercise.title}</h1>
      {exercise.summary ? (
        <p className="mt-2 text-[var(--md-sys-color-on-surface-variant)]">
          {exercise.summary}
        </p>
      ) : null}

      <div className="mt-8">
        <ExerciseRunner exercise={exercise} />
      </div>

      <p className="mt-10">
        <Link
          href="/exercises"
          className="text-sm font-semibold text-[var(--md-sys-color-primary)] hover:underline"
        >
          « Tüm alıştırmalar
        </Link>
      </p>
    </main>
  );
}