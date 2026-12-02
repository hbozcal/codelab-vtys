"use client";

import type { TryItConfig } from "@/lib/lessons/types";
import { HtmlPlayground } from "./html-playground";
import { SqlPlayground } from "./sql-playground";

export function TryIt({ config }: { config: TryItConfig }) {
  if (config.lang === "sql") {
    return (
      <SqlPlayground initialCode={config.code} seedSql={config.seedSql ?? ""} />
    );
  }
  return <HtmlPlayground initialCode={config.code} />;
}
