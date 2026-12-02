import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: `${slug} — Yakında` };
}

export default async function ComingSoonPage({ params }: Props) {
  const { slug } = await params;
  return (
    <main id="main-content" className="mx-auto max-w-2xl px-4 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-[var(--md-sys-color-primary)]">
        Yakında
      </p>
      <h1 className="mt-2 text-3xl font-bold capitalize">{slug.replace(/-/g, " ")}</h1>
      <p className="mt-4 text-[var(--md-sys-color-on-surface-variant)]">
        Bu track henüz yayında değil. HTML, CSS, JavaScript ve SQL ile başlayabilirsiniz.
      </p>
      <Button asChild className="mt-8">
        <Link href="/tutorials/html">Mevcut tutorial’lara dön</Link>
      </Button>
    </main>
  );
}
