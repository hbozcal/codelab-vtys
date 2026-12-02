"use client";

import { useMemo } from "react";
import { CodePlaygroundCore } from "./code-playground-core";
import { splitInitialCode } from "@/lib/playground/parse";
import type { LessonLang } from "@/lib/lessons/types";
import { buildTryItHref } from "@/lib/playground/tryit-link";

export function HtmlPlayground({
  initialCode,
  lang = "html",
  expandHref,
}: {
  initialCode: string;
  lang?: Exclude<LessonLang, "sql">;
  expandHref?: string;
}) {
  const sources = useMemo(() => splitInitialCode(initialCode, lang), [initialCode, lang]);
  const href = expandHref ?? undefined;

  return (
    <CodePlaygroundCore
      mode="embedded"
      initialSources={sources}
      baselineSources={sources}
      expandHref={href ?? buildTryItHref(lang, sources)}
    />
  );
}