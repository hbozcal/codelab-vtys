import type { Metadata } from "next";
import { getLessonRecord } from "@/lib/lessons/data";
import { defaultHtmlShell, splitInitialCode } from "@/lib/playground/parse";
import { loadSnippet } from "@/lib/playground/snippet-store";
import { TryItPageClient } from "@/components/playground/tryit-page-client";

export const metadata: Metadata = {
  title: "Try it Yourself",
};

type SearchParams = Promise<{
  track?: string;
  slug?: string;
  s?: string;
  lang?: string;
}>;

export default async function TryItPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  let initial = { html: defaultHtmlShell(), css: "", js: "" };
  let baseline = initial;
  let readOnly = false;
  let snippetId: string | undefined;
  let title: string | undefined;

  if (sp.s) {
    const stored = await loadSnippet(sp.s);
    if (stored) {
      initial = { html: stored.html, css: stored.css, js: stored.js };
      baseline = initial;
      readOnly = stored.readOnly === true;
      snippetId = stored.id;
      title = stored.title;
    }
  } else if (sp.track && sp.slug) {
    const record = getLessonRecord(sp.track, sp.slug);
    if (record?.tryIt && record.tryIt.lang !== "sql") {
      const split = splitInitialCode(record.tryIt.code, record.tryIt.lang);
      initial = split;
      baseline = split;
      title = `${record.title} — Try it`;
    }
  } else if (sp.lang === "css" || sp.lang === "javascript" || sp.lang === "html") {
    initial = splitInitialCode("", sp.lang);
    baseline = initial;
  }

  return (
    <TryItPageClient
      initialSources={initial}
      baselineSources={baseline}
      readOnly={readOnly}
      snippetId={snippetId}
      title={title}
      lessonTrack={sp.track}
      lessonSlug={sp.slug}
    />
  );
}