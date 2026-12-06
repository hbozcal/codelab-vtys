"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

type ChatLine = { role: "user" | "assistant"; text: string };

type TutorPanelProps = {
  track: string;
  slug: string;
  lessonTitle: string;
  enabled?: boolean;
};

export function TutorPanel({
  track,
  slug,
  lessonTitle,
  enabled = true,
}: TutorPanelProps) {
  const t = useTranslations("aiTutor");
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [lines, setLines] = useState<ChatLine[]>([]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines, open, busy]);

  if (!enabled) return null;

  const send = async () => {
    const message = input.trim();
    if (!message || busy) return;
    setInput("");
    setLines((prev) => [...prev, { role: "user", text: message }]);
    setBusy(true);
    try {
      const res = await fetch("/api/ai/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, track, slug }),
      });
      const data = (await res.json()) as { reply?: string; error?: { message?: string } };
      const reply =
        data.reply ??
        data.error?.message ??
        "Şu an yanıt veremiyorum. Lütfen tekrar dene.";
      setLines((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch {
      setLines((prev) => [
        ...prev,
        { role: "assistant", text: "Ağ hatası — tekrar dene." },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
  <>
      {!open ? (
        <Button
          type="button"
          size="lg"
          className="fixed bottom-6 right-6 z-40 gap-2 shadow-lg print:hidden"
          data-testid="ai-tutor-open"
          onClick={() => setOpen(true)}
        >
          <MessageCircle className="h-5 w-5" aria-hidden />
          {t("open")}
        </Button>
      ) : null}

      {open ? (
        <div
          className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)] shadow-2xl print:hidden"
          role="dialog"
          aria-label={t("title")}
          data-testid="ai-tutor-panel"
        >
          <header className="flex items-center justify-between border-b border-[var(--md-sys-color-outline)] px-4 py-3">
            <div>
              <p className="font-semibold">{t("title")}</p>
              <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
                {lessonTitle}
              </p>
            </div>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={t("close")}
              onClick={() => setOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            <p className="text-xs text-[var(--md-sys-color-on-surface-variant)]">
              {t("hint")}
            </p>
            {lines.map((line, i) => (
              <div
                key={`${line.role}-${i}`}
                className={
                  line.role === "user"
                    ? "ml-8 rounded-lg bg-[var(--md-sys-color-primary-container)] px-3 py-2 text-sm"
                    : "mr-4 rounded-lg bg-[var(--md-sys-color-surface-container-high)] px-3 py-2 text-sm"
                }
              >
                {line.text}
              </div>
            ))}
            {busy ? (
              <p className="text-sm text-[var(--md-sys-color-on-surface-variant)]">
                {t("thinking")}
              </p>
            ) : null}
            <div ref={endRef} />
          </div>

          <footer className="border-t border-[var(--md-sys-color-outline)] p-3">
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                void send();
              }}
            >
              <input
                className="min-w-0 flex-1 rounded-md border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface)] px-3 py-2 text-sm"
                value={input}
                placeholder={t("placeholder")}
                onChange={(e) => setInput(e.target.value)}
                disabled={busy}
              />
              <Button type="submit" size="icon" disabled={busy || !input.trim()} aria-label={t("send")}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </footer>
        </div>
      ) : null}
    </>
  );
}