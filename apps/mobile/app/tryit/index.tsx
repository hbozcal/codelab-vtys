import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/ui/Screen';
import { WebLessonView } from '@/components/WebLessonView';
import { TryItPlayground } from '@/components/tryit/TryItPlayground';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { apiErrorMessage, loadSnippet } from '@/lib/api';
import { getLesson } from '@/lib/catalog';
import { webPath } from '@/lib/config';
import { defaultHtmlShell, splitInitialCode } from '@/lib/playground/parse';
import type { PlaygroundSources } from '@/lib/playground/types';
import {
  parseLangParam,
  resolveTryItScreenMode,
} from '@/lib/tryit-mode';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function TryItScreen() {
  const params = useLocalSearchParams<{
    track?: string;
    slug?: string;
    s?: string;
    lang?: string;
  }>();
  const { t } = useTranslation();
  const colors = useThemeColors();
  const router = useRouter();
  const track = params.track ? String(params.track) : undefined;
  const slug = params.slug ? String(params.slug) : undefined;
  const snippetQuery = params.s ? String(params.s) : undefined;
  const lang = params.lang ? String(params.lang) : undefined;
  const lessonTryIt =
    track && slug ? getLesson(track, slug)?.tryIt ?? null : null;
  const mode = useMemo(
    () =>
      resolveTryItScreenMode({
        track,
        slug,
        s: snippetQuery,
        lang,
        lessonTryIt,
      }),
    [track, slug, snippetQuery, lang, lessonTryIt]
  );

  const [loading, setLoading] = useState(
    mode.kind === 'native' && mode.reason === 'snippet'
  );
  const [error, setError] = useState<string | null>(null);
  const [sources, setSources] = useState<PlaygroundSources>({
    html: defaultHtmlShell(),
    css: '',
    js: '',
  });
  const [baseline, setBaseline] = useState(sources);
  const [readOnly, setReadOnly] = useState(false);
  const [snippetId, setSnippetId] = useState<string | undefined>();
  const [title, setTitle] = useState<string | undefined>();

  useEffect(() => {
    if (mode.kind === 'sql') {
      const qs = new URLSearchParams();
      if (track) qs.set('fromTrack', track);
      if (slug) qs.set('fromSlug', slug);
      const sqlCode = mode.tryIt?.code?.trim();
      const seed = mode.tryIt?.seedSql?.trim();
      if (sqlCode) qs.set('sql', encodeURIComponent(sqlCode));
      if (seed) qs.set('seedSql', encodeURIComponent(seed));
      router.replace(`/(tabs)/lab/sql-playground${qs.size ? `?${qs}` : ''}` as never);
    }
  }, [mode, slug, track, router]);

  useEffect(() => {
    if (mode.kind !== 'native') return;

    if (mode.reason === 'snippet' && snippetQuery) {
      let cancelled = false;
      setLoading(true);
      setError(null);
      void (async () => {
        try {
          const stored = await loadSnippet(snippetQuery);
          if (cancelled) return;
          const next = { html: stored.html, css: stored.css, js: stored.js };
          setSources(next);
          setBaseline(next);
          setReadOnly(stored.readOnly === true);
          setSnippetId(stored.id);
          setTitle(stored.title);
        } catch (e) {
          if (!cancelled) setError(apiErrorMessage(e, t('tryIt.loadFailed')));
        } finally {
          if (!cancelled) setLoading(false);
        }
      })();
      return () => {
        cancelled = true;
      };
    }

    if (
      mode.reason === 'lesson' &&
      mode.tryIt &&
      mode.tryIt.lang !== 'sql'
    ) {
      const next = splitInitialCode(mode.tryIt.code, mode.tryIt.lang);
      setSources(next);
      setBaseline(next);
      setReadOnly(false);
      setSnippetId(undefined);
      setTitle(
        track && slug ? `${track}/${slug}` : undefined
      );
      setLoading(false);
      setError(null);
      return;
    }

    const parsedLang = parseLangParam(lang);
    if (parsedLang) {
      const next = splitInitialCode('', parsedLang);
      setSources(next);
      setBaseline(next);
      setReadOnly(false);
      setSnippetId(undefined);
      setTitle(undefined);
      setLoading(false);
      setError(null);
      return;
    }

    const next = { html: defaultHtmlShell(), css: '', js: '' };
    setSources(next);
    setBaseline(next);
    setReadOnly(false);
    setSnippetId(undefined);
    setTitle(undefined);
    setLoading(false);
    setError(null);
  }, [mode, lang, snippetQuery, t, track, slug]);

  if (mode.kind === 'sql') {
    return (
      <Screen>
        <ActivityIndicator color={colors.primary} />
        <Text style={{ color: colors.muted, marginTop: 8 }}>{t('tryIt.sqlRedirect')}</Text>
      </Screen>
    );
  }

  if (mode.kind === 'webview') {
    const qs = new URLSearchParams();
    if (track) qs.set('track', track);
    if (slug) qs.set('slug', slug);
    if (snippetQuery) qs.set('s', snippetQuery);
    const uri = webPath(`/tryit${qs.toString() ? `?${qs}` : ''}`);
    return (
      <Screen scroll padBottom={24}>
        <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 12 }}>
          {t('tryIt.title')}
        </Text>
        <Text style={{ color: colors.muted, marginBottom: 12 }}>{t('tryIt.webLessonHint')}</Text>
        <WebLessonView uri={uri} />
      </Screen>
    );
  }

  return (
    <Screen scroll padBottom={24}>
      <Text style={{ fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 8 }}>
        {t('tryIt.title')}
      </Text>
      <Text style={{ color: colors.muted, marginBottom: 12 }}>{t('tryIt.subtitleNative')}</Text>
      <ErrorBanner message={error ?? ''} onDismiss={() => setError(null)} />
      {loading ? (
        <View style={{ paddingVertical: 24 }}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <TryItPlayground
          initialSources={sources}
          baselineSources={baseline}
          readOnly={readOnly}
          snippetId={snippetId}
          title={title}
          onFork={() => {
            setReadOnly(false);
            setSnippetId(undefined);
          }}
        />
      )}
    </Screen>
  );
}
