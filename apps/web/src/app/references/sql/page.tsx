import type { Metadata } from "next";
import Link from "next/link";
import { SQL_FUNCTIONS } from "@/lib/sql/reference";

export const metadata: Metadata = { title: "SQL Functions Reference" };

export default function SqlReferenceIndexPage() {
  const cats = [...new Set(SQL_FUNCTIONS.map((f) => f.category))];
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-sm">
        <Link href="/references" className="text-[var(--md-sys-color-primary)]">
          References
        </Link>{" "}
        / SQL
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">SQL Functions</h1>
      <p className="mt-2 text-[var(--md-sys-color-on-surface-variant)]">
        Sözdizimi, örnek ve motor notları (sql.js / PostgreSQL).
      </p>
      {cats.map((cat) => (
        <section key={cat} className="mt-8">
          <h2 className="text-lg font-semibold">{cat}</h2>
          <ul className="mt-3 space-y-2">
            {SQL_FUNCTIONS.filter((f) => f.category === cat).map((f) => (
              <li key={f.id}>
                <Link
                  href={`/references/sql/${f.id}`}
                  className="font-mono text-[var(--md-sys-color-primary)] underline-offset-2 hover:underline"
                >
                  {f.name}
                </Link>
                <span className="ml-2 text-sm text-[var(--md-sys-color-on-surface-variant)]">
                  {f.description}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
