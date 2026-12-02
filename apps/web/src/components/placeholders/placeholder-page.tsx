import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PlaceholderPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <main id="main-content" className="mx-auto max-w-2xl px-4 py-16">
      <p className="text-sm font-semibold text-[var(--md-sys-color-secondary)]">Yer tutucu</p>
      <h1 className="mt-2 text-3xl font-bold">{title}</h1>
      <p className="mt-4 text-[var(--md-sys-color-on-surface-variant)]">{description}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/tutorials/sql">SQL Tutorial</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Ana sayfa</Link>
        </Button>
      </div>
    </main>
  );
}
