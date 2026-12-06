"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Monaco, OnMount } from "@monaco-editor/react";

const Editor = dynamic(
  () => import("@monaco-editor/react").then((m) => m.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[200px] flex-1 items-center justify-center text-sm text-[var(--md-sys-color-on-surface-variant)]">
        Editör yükleniyor…
      </div>
    ),
  }
);
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  buildPreviewDocument,
  IFRAME_MESSAGE_SOURCE,
  isTryItParentMessageOrigin,
  RUN_TIMEOUT_MS,
} from "@/lib/playground/parse";
import type {
  ConsoleEntry,
  PlaygroundIssue,
  PlaygroundSources,
  PlaygroundTabLanguage,
} from "@/lib/playground/types";

const PREFS_KEY = "codelab_tryit_prefs";

type Orientation = "horizontal" | "vertical";

type Prefs = {
  orientation: Orientation;
  fontSize: number;
  theme: "vs-dark" | "vs-light";
  autoRun: boolean;
  splitRatio: number;
};

const DEFAULT_PREFS: Prefs = {
  orientation: "horizontal",
  fontSize: 14,
  theme: "vs-dark",
  autoRun: false,
  splitRatio: 0.52,
};

function readPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) } as Prefs;
  } catch {
    return DEFAULT_PREFS;
  }
}

function writePrefs(p: Partial<Prefs>) {
  const next = { ...readPrefs(), ...p };
  localStorage.setItem(PREFS_KEY, JSON.stringify(next));
}

const TAB_LANG: Record<PlaygroundTabLanguage, string> = {
  html: "html",
  css: "css",
  javascript: "javascript",
};

const SOURCE_KEY: Record<PlaygroundTabLanguage, keyof PlaygroundSources> = {
  html: "html",
  css: "css",
  javascript: "js",
};

export type CodePlaygroundCoreProps = {
  mode: "embedded" | "full";
  initialSources: PlaygroundSources;
  baselineSources?: PlaygroundSources;
  readOnly?: boolean;
  snippetId?: string;
  title?: string;
  expandHref?: string;
  onFork?: () => void;
  className?: string;
};

function formatConsoleParts(parts: string[]): string {
  return parts.join(" ");
}

export function CodePlaygroundCore({
  mode,
  initialSources,
  baselineSources,
  readOnly: readOnlyProp = false,
  snippetId,
  title,
  expandHref,
  onFork,
  className,
}: CodePlaygroundCoreProps) {
  const baseline = baselineSources ?? initialSources;
  const [sources, setSources] = useState<PlaygroundSources>(initialSources);
  const [activeTab, setActiveTab] = useState<PlaygroundTabLanguage>("html");
  const [srcDoc, setSrcDoc] = useState("");
  const [runKey, setRunKey] = useState(0);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [editorReadOnly, setEditorReadOnly] = useState(readOnlyProp);
  const [consoleLines, setConsoleLines] = useState<ConsoleEntry[]>([]);
  const [issues, setIssues] = useState<PlaygroundIssue[]>([]);
  const [runStatus, setRunStatus] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(
    snippetId ? `/tryit/${snippetId}` : null
  );
  const [previewMenuOpen, setPreviewMenuOpen] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const splitRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef(false);
  const runTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastHeartbeatRef = useRef<number>(Date.now());

  const embeddedHeight = mode === "embedded" ? 280 : undefined;

  useEffect(() => {
    setPrefs(readPrefs());
  }, []);

  useEffect(() => {
    setSources(initialSources);
    setEditorReadOnly(readOnlyProp);
    if (snippetId) setShareUrl(`/tryit/${snippetId}`);
  }, [initialSources, readOnlyProp, snippetId]);

  const applyPrefs = useCallback((patch: Partial<Prefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      writePrefs(next);
      return next;
    });
  }, []);

  const collectMonacoIssues = useCallback(() => {
    const monaco = monacoRef.current;
    if (!monaco) return [];
    const models = monaco.editor.getModels();
    const out: PlaygroundIssue[] = [];
    for (const model of models) {
      const tab =
        model.getLanguageId() === "css"
          ? "css"
          : model.getLanguageId() === "javascript"
            ? "javascript"
            : "html";
      const markers = monaco.editor.getModelMarkers({ resource: model.uri });
      for (const m of markers) {
        if (m.severity === monaco.MarkerSeverity.Error || m.severity === monaco.MarkerSeverity.Warning) {
          out.push({
            id: `${model.uri}-${m.startLineNumber}-${m.message}`,
            severity: m.severity === monaco.MarkerSeverity.Error ? "error" : "warning",
            message: m.message,
            tab,
            line: m.startLineNumber,
            column: m.startColumn,
          });
        }
      }
    }
    return out;
  }, []);

  const runPreview = useCallback(() => {
    const syntax = collectMonacoIssues();
    setIssues(syntax);
    const hasError = syntax.some((i) => i.severity === "error");
    const parentOrigin =
      typeof window !== "undefined" ? window.location.origin : undefined;
    const doc = buildPreviewDocument(sources, { parentOrigin });
    setSrcDoc(doc);
    setRunKey((k) => k + 1);
    setConsoleLines([]);
    setRunStatus(hasError ? "Sözdizimi uyarıları var — önizleme yine de çalıştırıldı." : "Çalıştırıldı.");
    lastHeartbeatRef.current = Date.now();
    if (runTimeoutRef.current) clearTimeout(runTimeoutRef.current);
    runTimeoutRef.current = setTimeout(() => {
      const stale = Date.now() - lastHeartbeatRef.current > RUN_TIMEOUT_MS;
      if (stale) {
        setRunStatus("Zaman aşımı — sonsuz döngü veya uzun işlem olabilir.");
        setIssues((prev) => [
          ...prev,
          {
            id: `timeout-${Date.now()}`,
            severity: "error",
            message: "Çalışma zaman aşımına uğradı (iframe izole).",
          },
        ]);
        setSrcDoc("");
      }
    }, RUN_TIMEOUT_MS + 500);
  }, [sources, collectMonacoIssues]);

  useEffect(() => {
    if (!prefs.autoRun || editorReadOnly) return;
    const t = setTimeout(() => runPreview(), 900);
    return () => clearTimeout(t);
  }, [sources, prefs.autoRun, editorReadOnly, runPreview]);

  useEffect(() => {
    runPreview();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- ilk önizleme

  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      const data = ev.data;
      if (!data || typeof data !== "object") return;
      if ((data as { source?: unknown }).source !== IFRAME_MESSAGE_SOURCE) return;
      if (
        !isTryItParentMessageOrigin(ev.origin, window.location.origin)
      ) {
        return;
      }
      const type = (data as { type?: unknown }).type;
      if (type !== "heartbeat" && type !== "console") return;
      if (type === "heartbeat") {
        lastHeartbeatRef.current = Date.now();
        return;
      }
      if (type === "console") {
        const level = data.level === "warn" || data.level === "error" ? data.level : "log";
        const parts: string[] = Array.isArray(data.parts) ? data.parts : [String(data.parts)];
        setConsoleLines((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            level,
            message: formatConsoleParts(parts),
            at: new Date().toISOString(),
            line: typeof data.line === "number" ? data.line : undefined,
            column: typeof data.column === "number" ? data.column : undefined,
            stack: typeof data.stack === "string" ? data.stack : undefined,
          },
        ]);
        if (level === "error") {
          setIssues((prev) => [
            ...prev,
            {
              id: `rt-${Date.now()}`,
              severity: "error",
              message: formatConsoleParts(parts),
              line: data.line,
              column: data.column,
            },
          ]);
        }
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        runPreview();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [runPreview]);

  const setField = (tab: PlaygroundTabLanguage, value: string) => {
    const key = SOURCE_KEY[tab];
    setSources((s) => ({ ...s, [key]: value }));
  };

  const handleEditorMount: OnMount = (_editor, monaco) => {
    monacoRef.current = monaco;
  };

  const resetBaseline = () => {
    setSources(baseline);
    setRunStatus("Sıfırlandı.");
  };

  const saveShare = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/snippets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title ?? "Try it snippet",
          html: sources.html,
          css: sources.css,
          js: sources.js,
          readOnly: editorReadOnly,
        }),
      });
      const data = (await res.json()) as { id?: string; url?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? "Kayıt hatası");
      const url = data.url ?? `/tryit/${data.id}`;
      setShareUrl(url);
      setRunStatus("Paylaşım bağlantısı kaydedildi.");
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(`${window.location.origin}${url}`);
      }
    } catch (e) {
      setRunStatus(e instanceof Error ? e.message : "Kayıt başarısız");
    } finally {
      setSaving(false);
    }
  };

  const onDividerPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    dragRef.current = true;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onDividerPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current || !splitRef.current) return;
    const rect = splitRef.current.getBoundingClientRect();
    const ratio =
      prefs.orientation === "vertical"
        ? (e.clientX - rect.left) / rect.width
        : (e.clientY - rect.top) / rect.height;
    applyPrefs({ splitRatio: Math.min(0.82, Math.max(0.22, ratio)) });
  };

  const onDividerPointerUp = () => {
    dragRef.current = false;
  };

  const editorPaneStyle = useMemo(() => {
    if (prefs.orientation === "vertical") {
      return { flexBasis: `${prefs.splitRatio * 100}%` };
    }
    return { flexBasis: `${prefs.splitRatio * 100}%` };
  }, [prefs.orientation, prefs.splitRatio]);

  const previewPaneStyle = useMemo(() => ({ flex: 1, minWidth: 0, minHeight: 0 }), []);

  return (
    <section
      className={cn("flex flex-col gap-2", className)}
      aria-label={title ?? "Kod playground"}
      data-testid="code-playground"
    >
      <PlaygroundToolbar
        mode={mode}
        runStatus={runStatus}
        saving={saving}
        editorReadOnly={editorReadOnly}
        prefs={prefs}
        expandHref={expandHref}
        shareUrl={shareUrl}
        onRun={runPreview}
        onReset={resetBaseline}
        onSaveShare={saveShare}
        onToggleOrientation={() =>
          applyPrefs({
            orientation: prefs.orientation === "horizontal" ? "vertical" : "horizontal",
          })
        }
        onAutoRun={(v: boolean) => applyPrefs({ autoRun: v })}
        onFontSize={(v: number) => applyPrefs({ fontSize: v })}
        onTheme={(v: Prefs["theme"]) => applyPrefs({ theme: v })}
        onFork={() => {
          setEditorReadOnly(false);
          onFork?.();
        }}
      />

      <div
        ref={splitRef}
        className={cn(
          "flex min-h-0 overflow-hidden rounded-xl border border-[var(--md-sys-color-outline)] bg-[var(--sidebar)]",
          prefs.orientation === "vertical" ? "flex-row" : "flex-col",
          mode === "full" ? "h-[calc(100vh-11rem)]" : ""
        )}
      >
        <div className="flex min-h-0 min-w-0 flex-col" style={editorPaneStyle}>
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as PlaygroundTabLanguage)}
            className="flex h-full flex-col gap-0"
          >
            <div className="flex items-center justify-between border-b border-[var(--md-sys-color-outline)] px-2 py-1">
              <TabsList className="h-8">
                <TabsTrigger value="html">HTML</TabsTrigger>
                <TabsTrigger value="css">CSS</TabsTrigger>
                <TabsTrigger value="javascript">JavaScript</TabsTrigger>
              </TabsList>
              <span className="text-xs text-muted-foreground hidden sm:inline">Ctrl+Enter</span>
            </div>
            {(["html", "css", "javascript"] as const).map((tab) => (
              <TabsContent key={tab} value={tab} className="min-h-0 flex-1 data-active:flex">
                <Editor
                  height={embeddedHeight ?? "100%"}
                  language={TAB_LANG[tab]}
                  theme={prefs.theme}
                  value={sources[SOURCE_KEY[tab]]}
                  onChange={(v) => setField(tab, v ?? "")}
                  onMount={handleEditorMount}
                  options={{
                    readOnly: editorReadOnly,
                    minimap: { enabled: mode === "full" },
                    fontSize: prefs.fontSize,
                    wordWrap: "on",
                    ariaLabel: `${tab} editörü`,
                    scrollBeyondLastLine: false,
                  }}
                />
              </TabsContent>
            ))}
          </Tabs>
        </div>

        <div
          role="separator"
          aria-orientation={prefs.orientation === "vertical" ? "vertical" : "horizontal"}
          aria-label="Boyut ayarlayıcı"
          className={cn(
            "shrink-0 bg-[var(--md-sys-color-outline)] hover:bg-[var(--md-sys-color-primary)]",
            prefs.orientation === "vertical" ? "w-1.5 cursor-col-resize" : "h-1.5 cursor-row-resize"
          )}
          onPointerDown={onDividerPointerDown}
          onPointerMove={onDividerPointerMove}
          onPointerUp={onDividerPointerUp}
        />

        <div className="flex min-h-0 flex-col" style={previewPaneStyle}>
          <ResultChrome
            open={previewMenuOpen}
            onToggle={() => setPreviewMenuOpen((o) => !o)}
            onReload={runPreview}
          />
          <iframe
            key={runKey}
            ref={iframeRef}
            title="Çalışma önizlemesi"
            sandbox="allow-scripts"
            srcDoc={srcDoc}
            className="min-h-[160px] flex-1 w-full bg-white"
            data-testid="tryit-preview-iframe"
          />
          <PanelRow
            consoleLines={consoleLines}
            issues={issues}
            onClearConsole={() => setConsoleLines([])}
            compact={mode === "embedded"}
          />
        </div>
      </div>
    </section>
  );
}

function PlaygroundToolbar(props: {
  mode: "embedded" | "full";
  runStatus: string;
  saving: boolean;
  editorReadOnly: boolean;
  prefs: Prefs;
  expandHref?: string;
  shareUrl: string | null;
  onRun: () => void;
  onReset: () => void;
  onSaveShare: () => void;
  onToggleOrientation: () => void;
  onAutoRun: (v: boolean) => void;
  onFontSize: (n: number) => void;
  onTheme: (t: Prefs["theme"]) => void;
  onFork: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <Button type="button" size="sm" data-testid="tryit-run" onClick={props.onRun}>
        Çalıştır
      </Button>
      <Button type="button" size="sm" variant="outline" onClick={props.onReset}>
        Sıfırla
      </Button>
      {props.mode === "full" ? (
        <Button
          type="button"
          size="sm"
          variant="secondary"
          disabled={props.saving}
          onClick={props.onSaveShare}
          data-testid="tryit-save-share"
        >
          {props.saving ? "Kaydediliyor…" : "Kaydet / Paylaş"}
        </Button>
      ) : null}
      {props.editorReadOnly ? (
        <Button type="button" size="sm" variant="secondary" onClick={props.onFork} data-testid="tryit-fork">
          Fork
        </Button>
      ) : null}
      <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <input
          type="checkbox"
          checked={props.prefs.autoRun}
          disabled={props.editorReadOnly}
          onChange={(e) => props.onAutoRun(e.target.checked)}
          className="rounded border-[var(--md-sys-color-outline)]"
        />
        Oto-çalıştır
      </label>
      <Button type="button" size="sm" variant="ghost" onClick={props.onToggleOrientation} aria-pressed={props.prefs.orientation === "vertical"}>
        {props.prefs.orientation === "vertical" ? "Dikey böl" : "Yatay böl"}
      </Button>
      <Select
        value={String(props.prefs.fontSize)}
        onValueChange={(v) => props.onFontSize(Number(v))}
      >
        <SelectTrigger size="sm" className="w-[88px]" aria-label="Yazı boyutu">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {[12, 14, 16, 18].map((n) => (
            <SelectItem key={n} value={String(n)}>
              {n}px
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select
        value={props.prefs.theme}
        onValueChange={(v) => props.onTheme(v as Prefs["theme"])}
      >
        <SelectTrigger size="sm" className="w-[100px]" aria-label="Editör teması">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="vs-dark">Koyu</SelectItem>
          <SelectItem value="vs-light">Açık</SelectItem>
        </SelectContent>
      </Select>
      {props.expandHref ? (
        <Button asChild size="sm" variant="link" className="ml-auto">
          <Link href={props.expandHref} data-testid="tryit-expand-link">
            Try it Yourself »
          </Link>
        </Button>
      ) : props.shareUrl ? (
        <Link
          href={props.shareUrl}
          className="ml-auto text-xs text-[var(--md-sys-color-primary)] underline-offset-2 hover:underline"
        >
          {props.shareUrl}
        </Link>
      ) : null}
      {props.runStatus ? (
        <p className="w-full text-xs text-muted-foreground" role="status">
          {props.runStatus}
        </p>
      ) : null}
    </div>
  );
}

function ResultChrome({
  open,
  onToggle,
  onReload,
}: {
  open: boolean;
  onToggle: () => void;
  onReload: () => void;
}) {
  return (
    <div className="relative flex items-center gap-2 border-b border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-primary)] px-3 py-2 text-[var(--md-sys-color-on-primary)]">
      <button
        type="button"
        className="rounded px-2 py-0.5 text-sm font-semibold hover:bg-black/10"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls="preview-menu"
      >
        ☰ Sonuç
      </button>
      <span className="text-sm font-medium">CodeLab önizleme</span>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="ml-auto h-7 bg-white/15 text-[var(--md-sys-color-on-primary)] hover:bg-white/25"
        onClick={onReload}
      >
        Yenile
      </Button>
      {open ? (
        <div
          id="preview-menu"
          className="absolute z-10 mt-24 w-48 rounded-md border border-[var(--md-sys-color-outline)] bg-[var(--sidebar)] p-2 text-sm text-foreground shadow-lg"
        >
          <p className="px-2 py-1 text-muted-foreground">İzole sandbox iframe</p>
          <button type="button" className="w-full rounded px-2 py-1.5 text-left hover:bg-muted" onClick={onReload}>
            Yeniden çalıştır
          </button>
        </div>
      ) : null}
    </div>
  );
}

function PanelRow({
  consoleLines,
  issues,
  onClearConsole,
  compact,
}: {
  consoleLines: ConsoleEntry[];
  issues: PlaygroundIssue[];
  onClearConsole: () => void;
  compact: boolean;
}) {
  return (
    <div
      className={cn(
        "grid gap-0 border-t border-[var(--md-sys-color-outline)]",
        compact ? "grid-cols-1" : "md:grid-cols-2"
      )}
    >
      <div className="min-h-[80px] max-h-36 overflow-auto p-2 font-mono text-xs" data-testid="tryit-console">
        <div className="mb-1 flex items-center justify-between">
          <span className="font-sans text-xs font-semibold">Konsol</span>
          <Button type="button" size="sm" variant="ghost" className="h-6 px-2" onClick={onClearConsole}>
            Temizle
          </Button>
        </div>
        {consoleLines.length === 0 ? (
          <p className="text-muted-foreground">Konsol çıktısı yok.</p>
        ) : (
          <ul className="space-y-1">
            {consoleLines.map((line) => (
              <li
                key={line.id}
                className={cn(
                  line.level === "error" && "text-red-400",
                  line.level === "warn" && "text-amber-400"
                )}
              >
                <span className="text-muted-foreground">
                  {new Date(line.at).toLocaleTimeString()}
                  {line.line != null ? ` L${line.line}` : ""} ·{" "}
                </span>
                {line.message}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="min-h-[80px] max-h-36 overflow-auto border-t border-[var(--md-sys-color-outline)] p-2 text-xs md:border-t-0 md:border-l" data-testid="tryit-issues">
        <span className="font-semibold">Uyarılar / Hatalar</span>
        {issues.length === 0 ? (
          <p className="mt-1 text-muted-foreground">Sorun yok.</p>
        ) : (
          <ul className="mt-1 space-y-1">
            {issues.map((i) => (
              <li key={i.id} className={i.severity === "error" ? "text-red-400" : "text-amber-400"}>
                {i.tab ? `${i.tab}: ` : ""}
                {i.line != null ? `L${i.line} ` : ""}
                {i.message}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}