import type { Metadata } from "next";
import { Suspense } from "react";
import { DbWizard } from "@/components/db-lab/db-wizard";

export const metadata: Metadata = {
  title: "DB Lab",
  description:
    "Örnek veritabanları, FK’li şema üretimi, ER diyagramı ve paylaşılabilir şema linkleri",
};

export default function DbLabPage() {
  return (
    <main id="main-content" className="mx-auto max-w-[1200px] px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">DB Lab</h1>
        <p className="mt-2 text-[var(--md-sys-color-on-surface-variant)]">
          Örnek DB yükleyin, kolon/tip/FK ile şema üretin, ER’yi inceleyin ve link ile
          paylaşın.
        </p>
      </header>
      <Suspense fallback={<p>Yükleniyor…</p>}>
        <DbWizard />
      </Suspense>
    </main>
  );
}
