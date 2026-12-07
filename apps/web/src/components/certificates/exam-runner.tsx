"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type { PublicTrackExam } from "@/lib/certificates/types";

type Props = {
  exam: PublicTrackExam;
};

export function ExamRunner({ exam }: Props) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [displayName, setDisplayName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localScore, setLocalScore] = useState<number | null>(null);

  const submit = async () => {
    setError(null);
    setLocalScore(null);
    if (!displayName.trim()) {
      setError("Sertifikada görünecek adı girin.");
      return;
    }
    const missing = exam.questions.some((q) => !answers[q.id]);
    if (missing) {
      setError("Tüm soruları yanıtlayın.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          track: exam.track,
          displayName: displayName.trim(),
          answers,
        }),
      });
      const data = (await res.json()) as {
        code?: string;
        verifyUrl?: string;
        error?: { message?: string; details?: { score?: number } };
      };
      if (!res.ok) {
        if (data.error?.details?.score !== undefined) {
          setLocalScore(data.error.details.score);
        }
        setError(data.error?.message ?? "Sınav kaydedilemedi.");
        return;
      }
      if (data.verifyUrl) router.push(data.verifyUrl);
    } catch {
      setError("Ağ hatası — tekrar deneyin.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <label className="block text-sm font-medium" htmlFor="cert-name">
          Sertifikadaki ad
        </label>
        <input
          id="cert-name"
          className="mt-1 w-full max-w-md rounded-md border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-3 py-2 text-sm"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
        />
      </div>

      <ol className="space-y-6">
        {exam.questions.map((q, idx) => (
          <li
            key={q.id}
            className="rounded-xl border border-[var(--md-sys-color-outline)] p-4"
          >
            <p className="font-medium">
              {idx + 1}. {q.prompt}
            </p>
            <ul className="mt-3 space-y-2">
              {q.options.map((opt) => (
                <li key={opt.id}>
                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name={q.id}
                      value={opt.id}
                      checked={answers[q.id] === opt.id}
                      onChange={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: opt.id }))
                      }
                    />
                    {opt.text}
                  </label>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      {error ? (
        <p className="text-sm text-red-400" role="alert">
          {error}
          {localScore !== null ? ` (Puan: %${localScore})` : ""}
        </p>
      ) : null}

      <Button type="button" size="lg" disabled={busy} onClick={() => void submit()}>
        Sınavı gönder
      </Button>
    </div>
  );
}