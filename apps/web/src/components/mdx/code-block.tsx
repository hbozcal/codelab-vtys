"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CodeBlock({
  children,
  lang = "text",
  title,
  className,
}: {
  children: string;
  lang?: string;
  title?: string;
  className?: string;
}) {
  const code = typeof children === "string" ? children.replace(/\n$/, "") : String(children);
  const lines = code.split("\n");
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div
      className={cn(
        "my-6 overflow-hidden rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--sidebar)]",
        className
      )}
      data-lang={lang}
    >
      <div className="flex items-center justify-between border-b border-[var(--md-sys-color-outline)] px-3 py-2">
        <p className="text-xs font-medium text-[var(--md-sys-color-on-surface-variant)]">
          {title ?? lang}
        </p>
        <Button type="button" size="sm" variant="ghost" onClick={() => void onCopy()} aria-label="Kodu kopyala">
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span className="sr-only">{copied ? "Kopyalandı" : "Kopyala"}</span>
        </Button>
      </div>
      <pre className="overflow-x-auto p-0 text-sm leading-6">
        <code className="block font-mono">
          {lines.map((line, i) => (
            <span key={i} className="flex">
              <span
                className="w-10 shrink-0 select-none border-r border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container)]/40 px-2 text-right text-xs text-[var(--md-sys-color-on-surface-variant)]"
                aria-hidden
              >
                {i + 1}
              </span>
              <span className="flex-1 whitespace-pre px-3">{line || " "}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
