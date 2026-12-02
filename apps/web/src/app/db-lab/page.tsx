import type { Metadata } from "next";
import { DbWizard } from "@/components/db-lab/db-wizard";

export const metadata: Metadata = {
  title: "DB Lab",
  description: "Sayısal ve metinsel alan adedinden otomatik veritabanı üretimi",
};

export default function DbLabPage() {
  return (
    <main id="main-content" className="mx-auto max-w-[1200px] px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">DB Lab</h1>
        <p className="mt-2 text-[var(--md-sys-color-on-surface-variant)]">
          Alan adetlerini girin — örnek verilerle şema üretilir. ISO 9241-210: net hedef,
          geri bildirim, hata önleme.
        </p>
      </header>
      <DbWizard />
    </main>
  );
}
