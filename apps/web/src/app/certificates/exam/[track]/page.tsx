import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { featureFlags } from "@/lib/feature-flags";
import { loadTrackExam } from "@/lib/certificates/exam-loader";
import { toPublicExam } from "@/lib/certificates/public-exam";
import { ExamRunner } from "@/components/certificates/exam-runner";

type Props = { params: Promise<{ track: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { track } = await params;
  const exam = loadTrackExam(track);
  return { title: exam?.title ?? "Sınav" };
}

export default async function CertificateExamPage({ params }: Props) {
  if (!featureFlags.certificates) notFound();
  const { track } = await params;
  const exam = loadTrackExam(track);
  if (!exam) notFound();
  const publicExam = toPublicExam(exam);

  return (
    <main id="main-content" className="mx-auto max-w-[800px] px-4 py-12">
      <h1 className="text-3xl font-bold">{publicExam.title}</h1>
      <p className="mt-2 text-sm text-[var(--md-sys-color-on-surface-variant)]">
        Geçmek için en az %{publicExam.passPercent} doğru yanıt gerekir.
      </p>
      <div className="mt-8">
        <ExamRunner exam={publicExam} />
      </div>
    </main>
  );
}