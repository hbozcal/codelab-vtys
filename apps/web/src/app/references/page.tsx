import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "References" };

export default function ReferencesPage() {
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold tracking-tight">References</h1>
      <p className="mt-2 text-[var(--md-sys-color-on-surface-variant)]">
        Sözdizimi ve motor farkları. HTML/CSS/JS referansları Faz 8’de genişleyecek.
      </p>
      <ul className="mt-8 space-y-3">
        <li>
          <Link
            className="text-lg font-semibold text-[var(--md-sys-color-primary)] underline-offset-2 hover:underline"
            href="/references/sql"
          >
            SQL Functions
          </Link>
          <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
            AVG, COUNT, DATE, pencere fonksiyonları — SQLite vs PostgreSQL.
          </p>
        </li>
      </ul>
    </main>
  );
}
