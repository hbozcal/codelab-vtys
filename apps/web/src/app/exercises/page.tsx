import type { Metadata } from "next";
import Link from "next/link";
import { loadAllExercises } from "@/lib/exercises/loader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Alıştırmalar",
};

const typeLabel: Record<string, string> = {
  "multiple-choice": "Çoktan seçmeli",
  "fill-blank": "Boşluk doldur",
  "sql-assert": "SQL doğrula",
};

export default function ExercisesPage() {
  const exercises = loadAllExercises();

  return (
    <main id="main-content" className="mx-auto max-w-[1200px] px-4 py-8">
      <h1 className="text-3xl font-bold">Alıştırmalar</h1>
      <p className="mt-2 text-[var(--md-sys-color-on-surface-variant)]">
        HTML, JavaScript ve SQL için kısa quiz ve sorgu alıştırmaları. Her kartı açıp
        anında geri bildirim alın.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {exercises.map((ex) => (
          <Card key={ex.id}>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline">{ex.track}</Badge>
                <Badge variant="secondary">{typeLabel[ex.type] ?? ex.type}</Badge>
              </div>
              <CardTitle className="mt-2">{ex.title}</CardTitle>
              <CardDescription>{ex.summary ?? "Pratik soru"}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href={`/exercises/${ex.id}`}>Başla »</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  );
}