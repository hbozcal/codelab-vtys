import type { Metadata } from "next";
import Link from "next/link";
import { tracks, getLessons } from "@/lib/lessons/data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Exercises",
};

export default function ExercisesPage() {
  return (
    <main id="main-content" className="mx-auto max-w-[1200px] px-4 py-8">
      <h1 className="text-3xl font-bold">Exercises</h1>
      <p className="mt-2 text-[var(--md-sys-color-on-surface-variant)]">
        Her derste Try-it ile pratik yapın. SQL için DB Lab ile kendi tablonuzu üretin.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {tracks.map((t) => {
          const list = getLessons(t.id);
          const practice = list.find((l) => l.tryIt) ?? list[0];
          return (
            <Card key={t.id}>
              <CardHeader>
                <CardTitle>{t.title}</CardTitle>
                <CardDescription>{list.length} ders · Try-it destekli</CardDescription>
              </CardHeader>
              <CardContent className="flex gap-2">
                <Button asChild>
                  <Link href={`/tutorials/${t.id}/${practice.slug}`}>Pratik yap »</Link>
                </Button>
                {t.id === "sql" ? (
                  <Button asChild variant="outline">
                    <Link href="/db-lab">DB Lab</Link>
                  </Button>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </main>
  );
}
