import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { featureFlags } from "@/lib/feature-flags";
import { getCertificateByCode } from "@/lib/certificates/certificate-store";
import { CertificatePdfButton } from "@/components/certificates/certificate-pdf-button";
import { PrintButton } from "@/components/certificates/print-button";
import { getTrack } from "@/lib/lessons/data";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  return { title: `Sertifika ${code}` };
}

export default async function VerifyCertificatePage({ params }: Props) {
  if (!featureFlags.certificates) notFound();
  const { code } = await params;
  const cert = await getCertificateByCode(code);
  if (!cert) notFound();

  const trackMeta = getTrack(cert.track);
  const issuedAt = new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "long",
  }).format(new Date(cert.createdAt));

  return (
    <main id="main-content" className="mx-auto max-w-[720px] px-4 py-12">
      <article
        className="rounded-2xl border-2 border-[var(--md-sys-color-primary)] bg-[var(--md-sys-color-surface-container)] p-8 text-center shadow-lg print:shadow-none"
        id="certificate-print"
      >
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--md-sys-color-primary)]">
          CodeLab VTYS
        </p>
        <h1 className="mt-4 text-3xl font-bold">Katılım Belgesi</h1>
        <p className="mt-6 text-2xl font-semibold">{cert.displayName}</p>
        <p className="mt-3 text-[var(--md-sys-color-on-surface-variant)]">
          {trackMeta?.label ?? cert.track} track sınavını{" "}
          <strong>%{cert.score}</strong> ile tamamladı.
        </p>
        <p className="mt-2 text-sm text-[var(--md-sys-color-on-surface-variant)]">
          Doğrulama kodu: <span className="font-mono">{cert.code}</span>
        </p>
        <p className="mt-1 text-sm text-[var(--md-sys-color-on-surface-variant)]">
          {issuedAt}
        </p>
      </article>

      <div className="mt-6 flex flex-wrap justify-center gap-3 print:hidden">
        <CertificatePdfButton
          displayName={cert.displayName}
          track={cert.track}
          score={cert.score}
          code={cert.code}
          issuedAt={issuedAt}
        />
        <PrintButton />
      </div>
    </main>
  );
}