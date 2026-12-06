import Link from "next/link";
import { Check } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { tracks } from "@/lib/lessons/data";
import { ContinueLearning } from "@/components/progress/continue-learning";

const featureKeys = [
  "feature1",
  "feature2",
  "feature3",
  "feature4",
  "feature5",
  "feature6",
] as const;

export default async function HomePage() {
  const t = await getTranslations("home");

  return (
    <main id="main-content">
      <section className="relative overflow-hidden border-b border-[var(--md-sys-color-outline)]">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          aria-hidden
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 20% 20%, #026b4588, transparent), radial-gradient(ellipse 60% 50% at 80% 0%, #243447aa, transparent)",
          }}
        />
        <div className="relative mx-auto grid max-w-[1600px] gap-10 px-4 py-16 lg:grid-cols-[1.2fr_0.8fr] lg:py-24">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-[var(--md-sys-color-primary)]">
              {t("eyebrow")}
            </p>
            <h1 className="max-w-xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              {t("title")}
            </h1>
            <p className="mt-4 max-w-xl text-lg text-[var(--md-sys-color-on-surface-variant)]">
              {t("subtitle")}{" "}
              <span className="font-semibold text-[var(--md-sys-color-secondary)]">
                {t("subtitleBold")}
              </span>
            </p>
            <ul className="mt-8 grid gap-2 sm:grid-cols-2">
              {featureKeys.map((key) => (
                <li key={key} className="flex items-start gap-2 text-sm text-white/90">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--md-sys-color-primary)]"
                    aria-hidden
                  />
                  <span>{t(key)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/tutorials/sql">{t("ctaSql")}</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/db-lab">{t("ctaDbLab")}</Link>
              </Button>
            </div>
          </div>

          <aside
            className="rounded-2xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] p-6 shadow-xl"
            aria-label={t("progressAside")}
          >
            <ContinueLearning className="mb-6 rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-high)] p-4" />
            <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
              {t("activeTracks")}
            </p>
            <p className="mt-1 text-4xl font-bold text-[var(--md-sys-color-primary)]">
              {tracks.length}
            </p>
            <ul className="mt-6 space-y-3">
              {tracks.map((track) => (
                <li key={track.id}>
                  <Link
                    href={`/tutorials/${track.id}`}
                    className="flex items-center justify-between rounded-lg bg-[var(--md-sys-color-surface-container-high)] px-3 py-3 text-sm hover:brightness-110 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)]"
                  >
                    <span className="font-semibold">{track.label}</span>
                    <span className="text-[var(--md-sys-color-on-surface-variant)]">
                      {t("openTrack")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Button asChild className="mt-6 w-full">
              <Link href="/exercises">{t("ctaExercises")}</Link>
            </Button>
          </aside>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-4 py-14">
        <h2 className="text-2xl font-bold">{t("whyTitle")}</h2>
        <p className="mt-2 max-w-2xl text-[var(--md-sys-color-on-surface-variant)]">
          {t("whyBody")}
        </p>
      </section>
    </main>
  );
}