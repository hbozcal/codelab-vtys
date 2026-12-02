import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSqlFunction, SQL_FUNCTIONS } from "@/lib/sql/reference";

export function generateStaticParams() {
  return SQL_FUNCTIONS.map((f) => ({ id: f.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const fn = getSqlFunction(id);
  return { title: fn ? `${fn.name} — SQL Reference` : "SQL Reference" };
}

export default async function SqlFnPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const fn = getSqlFunction(id);
  if (!fn) notFound();

  return (
    <main id="main-content" className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-sm">
        <Link href="/references" className="text-[var(--md-sys-color-primary)]">
          References
        </Link>{" "}
        /{" "}
        <Link href="/references/sql" className="text-[var(--md-sys-color-primary)]">
          SQL
        </Link>{" "}
        / {fn.name}
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">{fn.name}</h1>
      <p className="mt-2 text-[var(--md-sys-color-on-surface-variant)]">{fn.description}</p>

      <h2 className="mt-8 text-lg font-semibold">Sözdizimi</h2>
      <pre className="mt-2 overflow-x-auto rounded-lg bg-[#0f1720] p-4 text-sm text-[#d7ffe9]">
        {fn.syntax}
      </pre>

      <h2 className="mt-8 text-lg font-semibold">Örnek</h2>
      <pre className="mt-2 overflow-x-auto rounded-lg bg-[#0f1720] p-4 text-sm text-[#d7ffe9]">
        {fn.example}
      </pre>

      <h2 className="mt-8 text-lg font-semibold">Motor farkları</h2>
      <table className="mt-2 w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--md-sys-color-outline)]">
            <th className="py-2 pr-4">Motor</th>
            <th className="py-2">Not</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-[var(--md-sys-color-outline)]">
            <td className="py-2 pr-4 font-medium">SQLite (sql.js)</td>
            <td className="py-2">{fn.engines.sqlite}</td>
          </tr>
          <tr>
            <td className="py-2 pr-4 font-medium">PostgreSQL</td>
            <td className="py-2">{fn.engines.postgres}</td>
          </tr>
        </tbody>
      </table>
    </main>
  );
}
