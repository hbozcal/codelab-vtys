import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { featureFlags } from "@/lib/feature-flags";
import { listExamTracks } from "@/lib/certificates/exam-loader";
import { getTrack } from "@/lib/lessons/data";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Certificates" };

export default async function CertificatesPage() {
  if (!featureFlags.certificates) notFound();

  const t = await getTranslations("certificates");
  const tracks = listExamTracks();

  return (
    <main id="main-content" className="mx-auto max-w-[900px] px-4 py-12">
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <p className="mt-2 text-[var(--md-sys-color-on-surface-variant)]">
        {t("description")}
      </p>
      <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">
        {t("passScore")}
      </p>

      <ul className="mt-8 space-y-4">
        {tracks.map((trackId) => {
          const meta = getTrack(trackId);
          return (
            <li
              key={trackId}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--md-sys-color-outline)] p-4"
            >
              <div>
                <p className="font-semibold">{meta?.label ?? trackId}</p>
                <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
                  5 çoktan seçmeli soru
                </p>
              </div>
              <Button asChild>
                <Link href={`/certificates/exam/${trackId}`}>{t("takeExam")}</Link>
              </Button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}