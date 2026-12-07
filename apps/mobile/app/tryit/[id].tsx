import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/ui/Screen';
import { WebLessonView } from '@/components/WebLessonView';
import { TryItPlayground } from '@/components/tryit/TryItPlayground';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { apiErrorMessage, loadSnippet } from '@/lib/api';
import { webPath } from '@/lib/config';
import type { PlaygroundSources } from '@/lib/playground/types';
import { defaultHtmlShell } from '@/lib/playground/parse';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function TryItSnippetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const snippetId = String(id ?? '').trim();
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [useWebFallback, setUseWebFallback] = useState(false);
  const [sources, setSources] = useState<PlaygroundSources>({
    html: defaultHtmlShell(),
    css: '',
    js: '',
  });
  const [readOnly, setReadOnly] = useState(false);
  const [title, setTitle] = useState<string | undefined>();

  useEffect(() => {
    if (!snippetId) {
      setError(t('tryIt.invalidId'));
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    void (async () => {
      try {
        const stored = await loadSnippet(snippetId);
        if (cancelled) return;
        setSources({ html: stored.html, css: stored.css, js: stored.js });
        setReadOnly(stored.readOnly === true);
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
  }, [snippetId, t]);

  if (useWebFallback && snippetId) {
    return (
      <Screen scroll padBottom={24}>
        <Text style={{ fontSize: 20, fontWeight: '800', color: colors.text, marginBottom: 8 }}>
          {t('tryIt.snippetTitle', { id: snippetId })}
        </Text>
        <WebLessonView uri={webPath(`/tryit/${snippetId}`)} />
      </Screen>
    );
  }

  return (
    <Screen scroll padBottom={24}>
      <Text style={{ fontSize: 20, fontWeight: '800', color: colors.text, marginBottom: 8 }}>
        {t('tryIt.snippetTitle', { id: snippetId || '…' })}
      </Text>
      <ErrorBanner message={error ?? ''} onDismiss={() => setError(null)} />
      {error ? (
        <Pressable onPress={() => setUseWebFallback(true)} style={{ marginVertical: 8 }}>
          <Text style={{ color: colors.primary, fontWeight: '600' }}>{t('tryIt.openWebFallback')}</Text>
        </Pressable>
      ) : null}
      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 16 }} />
      ) : !error ? (
        <TryItPlayground
          initialSources={sources}
          baselineSources={sources}
          readOnly={readOnly}
          snippetId={snippetId}
          title={title}
          onFork={() => {
            setReadOnly(false);
          }}
        />
      ) : null}
    </Screen>
  );
}