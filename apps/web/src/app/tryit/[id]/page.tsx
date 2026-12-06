import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadSnippet } from "@/lib/playground/snippet-store";
import { isValidSnippetId } from "@/lib/playground/snippet-id";
import { TryItPageClient } from "@/components/playground/tryit-page-client";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const stored = isValidSnippetId(id) ? await loadSnippet(id) : null;
  return { title: stored?.title ?? `Snippet ${id}` };
}

export default async function TryItSnippetPage({ params }: Props) {
  const { id } = await params;
  if (!isValidSnippetId(id)) notFound();
  const stored = await loadSnippet(id);
  if (!stored) notFound();

  const sources = { html: stored.html, css: stored.css, js: stored.js };

  return (
    <TryItPageClient
      initialSources={sources}
      baselineSources={sources}
      readOnly={stored.readOnly === true}
      snippetId={stored.id}
      title={stored.title ?? "Paylaşılan snippet"}
    />
  );
}