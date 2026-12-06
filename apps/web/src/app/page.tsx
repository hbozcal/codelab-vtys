import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tracks } from "@/lib/lessons/data";
import { ContinueLearning } from "@/components/progress/continue-learning";

const features = [
  "Konu anlatımı (HTML, CSS, JS, SQL)",
  "Örnek kod blokları",
  "Try-it: tarayıcıda anında test",
  "SQL Hızlı (SQLite) + Gerçek (PostgreSQL)",
  "DB Lab: alan adedinden otomatik şema",
  "WCAG 2.2 AA odaklı arayüz",
];

export default function HomePage() {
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
              CodeLab VTYS
            </p>
            <h1 className="max-w-xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Learn to Code
            </h1>
            <p className="mt-4 max-w-xl text-lg text-[var(--md-sys-color-on-surface-variant)]">
              Ücretsiz tutorial’lar, örnekler ve referanslar.{" "}
              <span className="font-semibold text-[var(--md-sys-color-secondary)]">
                Kayıt zorunlu değil, hemen öğrenmeye başla.
              </span>
            </p>
            <ul className="mt-8 grid gap-2 sm:grid-cols-2">
              {features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-white/90">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--md-sys-color-primary)]"
                    aria-hidden
                  />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/tutorials/sql">SQL öğrenmeye başla »</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/db-lab">DB Lab aç</Link>
              </Button>
            </div>
          </div>

          <aside
            className="rounded-2xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] p-6 shadow-xl"
            aria-label="Öğrenme durumu özeti"
          >
            <ContinueLearning className="mb-6 rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-high)] p-4" />
            <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">Aktif track’ler</p>
            <p className="mt-1 text-4xl font-bold text-[var(--md-sys-color-primary)]">
              {tracks.length}
            </p>
            <ul className="mt-6 space-y-3">
              {tracks.map((t) => (
                <li key={t.id}>
                  <Link
                    href={`/tutorials/${t.id}`}
                    className="flex items-center justify-between rounded-lg bg-[var(--md-sys-color-surface-container-high)] px-3 py-3 text-sm hover:brightness-110 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--md-sys-color-focus-ring)]"
                  >
                    <span className="font-semibold">{t.label}</span>
                    <span className="text-[var(--md-sys-color-on-surface-variant)]">Aç »</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Button asChild className="mt-6 w-full">
              <Link href="/exercises">Alıştırmalara git</Link>
            </Button>
          </aside>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-4 py-14">
        <h2 className="text-2xl font-bold">Neden CodeLab?</h2>
        <p className="mt-2 max-w-2xl text-[var(--md-sys-color-on-surface-variant)]">
          W3Schools benzeri navigasyon ve pedagoji; VTYS dersleri için hibrit SQL motoru ve
          otomatik veritabanı üretimi ile birleştirildi. Material 3 token’ları ve WCAG odak
          halkaları arayüzde uygulanır.
        </p>
      </section>
    </main>
  );
}
