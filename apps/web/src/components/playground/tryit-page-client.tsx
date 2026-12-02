"use client";

import { useEffect, useState } from "react";
import { CodePlaygroundCore } from "./code-playground-core";
import type { PlaygroundSources } from "@/lib/playground/types";
import { decodeSourcesFromHash, lessonTryItHref } from "@/lib/playground/tryit-link";
import Link from "next/link";

type Props = {
  initialSources: PlaygroundSources;
  baselineSources: PlaygroundSources;
  readOnly?: boolean;
  snippetId?: string;
  title?: string;
  lessonTrack?: string;
  lessonSlug?: string;
};

export function TryItPageClient({
  initialSources,
  baselineSources,
  readOnly,
  snippetId,
  title,
  lessonTrack,
  lessonSlug,
}: Props) {
  const [sources, setSources] = useState(initialSources);
  const [shareReadOnly, setShareReadOnly] = useState(readOnly ?? false);
  const [loadedId, setLoadedId] = useState(snippetId);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    setSources(initialSources);
    setShareReadOnly(readOnly ?? false);
    setLoadedId(snippetId);
  }, [initialSources, readOnly, snippetId]);

  useEffect(() => {
    const fromHash = decodeSourcesFromHash(window.location.hash);
    if (fromHash && (fromHash.html || fromHash.css || fromHash.js)) {
      setSources(fromHash);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sid = params.get("s");
    if (!sid) return;
    void (async () => {
      try {
        const res = await fetch(`/api/snippets/${encodeURIComponent(sid)}`);
        const data = (await res.json()) as PlaygroundSources & {
          error?: string;
          readOnly?: boolean;
          id?: string;
        };
        if (!res.ok) throw new Error(data.error ?? "Snippet yüklenemedi");
        setSources({ html: data.html, css: data.css, js: data.js });
        setShareReadOnly(data.readOnly === true);
        setLoadedId(data.id ?? sid);
      } catch (e) {
        setLoadError(e instanceof Error ? e.message : "Yüklenemedi");
      }
    })();
  }, []);

  return (
    <div className="mx-auto flex max-w-[1800px] flex-col gap-4 px-4 py-6">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {title ?? "Try it Yourself"}
          </h1>
          <p className="text-sm text-muted-foreground">
            HTML, CSS ve JavaScript — sandbox önizleme ve konsol.
          </p>
        </div>
        {lessonTrack && lessonSlug ? (
          <Link
            href={`/tutorials/${lessonTrack}/${lessonSlug}`}
            className="text-sm text-[var(--md-sys-color-primary)] hover:underline"
          >
            « Derse dön
          </Link>
        ) : null}
      </header>
      {loadError ? (
        <p className="text-sm text-red-400" role="alert">
          {loadError}
        </p>
      ) : null}
      <CodePlaygroundCore
        mode="full"
        initialSources={sources}
        baselineSources={baselineSources}
        readOnly={shareReadOnly}
        snippetId={loadedId}
        title={title}
        onFork={() => {
          setShareReadOnly(false);
          if (lessonTrack && lessonSlug) {
            window.history.replaceState(null, "", lessonTryItHref(lessonTrack, lessonSlug));
          }
        }}
      />
    </div>
  );
}