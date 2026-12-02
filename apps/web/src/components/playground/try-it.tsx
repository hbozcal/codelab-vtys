"use client";

import type { TryItConfig } from "@/lib/lessons/types";
import { HtmlPlayground } from "./html-playground";
import { SqlPlayground } from "./sql-playground";
import { lessonTryItHref } from "@/lib/playground/tryit-link";

export function TryIt({
  config,
  track,
  slug,
}: {
  config: TryItConfig;
  track?: string;
  slug?: string;
}) {
  if (config.lang === "sql") {
    return (
      <SqlPlayground initialCode={config.code} seedSql={config.seedSql ?? ""} />
    );
  }
  const expandHref =
    track && slug ? lessonTryItHref(track, slug) : undefined;
  return (
    <HtmlPlayground
      initialCode={config.code}
      lang={config.lang}
      expandHref={expandHref}
    />
  );
}