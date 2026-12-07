import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { apiErrorMessage, saveSnippet } from '@/lib/api';
import { appConfig, webPath } from '@/lib/config';
import {
  buildPreviewDocument,
  IFRAME_MESSAGE_SOURCE,
  RUN_TIMEOUT_MS,
} from '@/lib/playground/preview';
import type {
  ConsoleEntry,
  ConsoleLevel,
  PlaygroundSources,
  PlaygroundTabLanguage,
} from '@/lib/playground/types';
import { useThemeColors } from '@/hooks/useThemeColors';

const TAB_ORDER: PlaygroundTabLanguage[] = ['html', 'css', 'javascript'];

const SOURCE_KEY: Record<PlaygroundTabLanguage, keyof PlaygroundSources> = {
  html: 'html',
  css: 'css',
  javascript: 'js',
};

type Props = {
  initialSources: PlaygroundSources;
  baselineSources?: PlaygroundSources;
  readOnly?: boolean;
  snippetId?: string;
  title?: string;
  onFork?: () => void;
};

function formatConsoleParts(parts: string[]): string {
  return parts.join(' ');
}

export function TryItPlayground({
  initialSources,
  baselineSources,
  readOnly: readOnlyProp = false,
  snippetId,
  title,
  onFork,
}: Props) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const baseline = baselineSources ?? initialSources;
  const [sources, setSources] = useState(initialSources);
  const [activeTab, setActiveTab] = useState<PlaygroundTabLanguage>('html');
  const [editorReadOnly, setEditorReadOnly] = useState(readOnlyProp);
  const [previewHtml, setPreviewHtml] = useState(() => buildPreviewDocument(initialSources));
  const [runKey, setRunKey] = useState(0);
  const [runStatus, setRunStatus] = useState('');
  const [consoleLines, setConsoleLines] = useState<ConsoleEntry[]>([]);
  const [saving, setSaving] = useState(false);
  const [shareId, setShareId] = useState<string | null>(snippetId ?? null);
  const [banner, setBanner] = useState<string | null>(null);
  const lastHeartbeatRef = useRef(Date.now());
  const runTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setSources(initialSources);
    setEditorReadOnly(readOnlyProp);
    setPreviewHtml(buildPreviewDocument(initialSources));
    setRunKey((k) => k + 1);
    if (snippetId) setShareId(snippetId);
  }, [initialSources, readOnlyProp, snippetId]);

  const shareWebUrl = useMemo(
    () => (shareId ? webPath(`/tryit/${shareId}`) : null),
    [shareId]
  );

  const runPreview = useCallback(() => {
    const doc = buildPreviewDocument(sources);
    setPreviewHtml(doc);
    setRunKey((k) => k + 1);
    setConsoleLines([]);
    setRunStatus(t('tryIt.runOk'));
    lastHeartbeatRef.current = Date.now();
    if (runTimeoutRef.current) clearTimeout(runTimeoutRef.current);
    runTimeoutRef.current = setTimeout(() => {
      const stale = Date.now() - lastHeartbeatRef.current > RUN_TIMEOUT_MS;
      if (stale) {
        setRunStatus(t('tryIt.runTimeout'));
        setPreviewHtml('');
      }
    }, RUN_TIMEOUT_MS + 500);
  }, [sources, t]);

  useEffect(() => {
    return () => {
      if (runTimeoutRef.current) clearTimeout(runTimeoutRef.current);
    };
  }, []);

  const setField = (tab: PlaygroundTabLanguage, value: string) => {
    const key = SOURCE_KEY[tab];
    setSources((s) => ({ ...s, [key]: value }));
  };

  const resetBaseline = () => {
    setSources(baseline);
    setRunStatus(t('tryIt.resetDone'));
  };

  const onSaveShare = async () => {
    setSaving(true);
    setBanner(null);
    try {
      const res = await saveSnippet({
        title: title ?? 'Try it snippet',
        html: sources.html,
        css: sources.css,
        js: sources.js,
        readOnly: editorReadOnly,
      });
      setShareId(res.id);
      setRunStatus(t('tryIt.saveOk'));
      const link = webPath(res.url ?? `/tryit/${res.id}`);
      await Clipboard.setStringAsync(link);
    } catch (e) {
      setBanner(apiErrorMessage(e, t('tryIt.saveFailed')));
    } finally {
      setSaving(false);
    }
  };

  const onCopyLink = async () => {
    if (!shareWebUrl) return;
    await Clipboard.setStringAsync(shareWebUrl);
    setRunStatus(t('tryIt.linkCopied'));
  };

  const onWebViewMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data) as {
        source?: string;
        type?: string;
        level?: ConsoleLevel;
        parts?: string[];
      };
      if (data.source !== IFRAME_MESSAGE_SOURCE) return;
      if (data.type === 'heartbeat') {
        lastHeartbeatRef.current = Date.now();
        return;
      }
      if (data.type === 'console' && data.level && data.parts) {
        const entry: ConsoleEntry = {
          id: `${Date.now()}-${Math.random()}`,
          level: data.level,
          message: formatConsoleParts(data.parts.map(String)),
        };
        setConsoleLines((prev) => [...prev.slice(-80), entry]);
      }
    } catch {
      /* ignore malformed messages */
    }
  };

  const tabLabel = (tab: PlaygroundTabLanguage) => {
    if (tab === 'html') return t('tryIt.tabHtml');
    if (tab === 'css') return t('tryIt.tabCss');
    return t('tryIt.tabJs');
  };

  return (
    <View style={styles.wrap}>
      {title ? (
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      ) : null}
      <ErrorBanner message={banner ?? ''} onDismiss={() => setBanner(null)} />

      <View style={styles.toolbar}>
        <Button title={t('tryIt.run')} onPress={runPreview} />
        <Button
          title={t('tryIt.reset')}
          variant="outline"
          onPress={resetBaseline}
          disabled={editorReadOnly}
        />
        <Button
          title={t('tryIt.saveShare')}
          variant="outline"
          onPress={onSaveShare}
          loading={saving}
          disabled={editorReadOnly}
        />
        {editorReadOnly && onFork ? (
          <Button title={t('tryIt.fork')} variant="ghost" onPress={onFork} />
        ) : null}
      </View>

      {runStatus ? (
        <Text style={{ color: colors.muted, fontSize: 13, marginBottom: 8 }}>{runStatus}</Text>
      ) : null}

      {shareId ? (
        <View style={[styles.shareBox, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <Text style={{ color: colors.muted, fontSize: 12 }}>{t('tryIt.shareId')}</Text>
          <Text style={{ color: colors.text, fontWeight: '700' }} selectable>
            {shareId}
          </Text>
          {shareWebUrl ? (
            <Pressable onPress={onCopyLink}>
              <Text style={{ color: colors.primary, fontSize: 13 }} selectable>
                {shareWebUrl}
              </Text>
            </Pressable>
          ) : null}
          <Text style={{ color: colors.muted, fontSize: 12 }}>
            {t('tryIt.mobilePath', { path: `/tryit/${shareId}` })}
          </Text>
          <Button title={t('tryIt.copyLink')} variant="outline" onPress={onCopyLink} />
        </View>
      ) : null}

      <View style={[styles.tabRow, { borderColor: colors.border }]}>
        {TAB_ORDER.map((tab) => {
          const active = tab === activeTab;
          return (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tab,
                active && { borderBottomColor: colors.primary, borderBottomWidth: 2 },
              ]}
            >
              <Text style={{ color: active ? colors.primary : colors.muted, fontWeight: '700' }}>
                {tabLabel(tab)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <TextInput
        multiline
        scrollEnabled
        editable={!editorReadOnly}
        value={sources[SOURCE_KEY[activeTab]]}
        onChangeText={(text) => setField(activeTab, text)}
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        textAlignVertical="top"
        style={[
          styles.editor,
          {
            color: colors.text,
            borderColor: colors.border,
            backgroundColor: colors.card,
            fontFamily: 'monospace',
          },
        ]}
        accessibilityLabel={tabLabel(activeTab)}
      />

      <Text style={[styles.sectionLabel, { color: colors.text }]}>{t('tryIt.preview')}</Text>
      <View style={[styles.previewBox, { borderColor: colors.border }]}>
        <WebView
          key={runKey}
          originWhitelist={['*']}
          source={{ html: previewHtml, baseUrl: appConfig.webUrl }}
          onMessage={onWebViewMessage}
          javaScriptEnabled
          style={styles.previewWeb}
        />
      </View>

      <Text style={[styles.sectionLabel, { color: colors.text }]}>{t('tryIt.console')}</Text>
      <ScrollView
        style={[
          styles.console,
          { borderColor: colors.border, backgroundColor: colors.card },
        ]}
      >
        {consoleLines.length === 0 ? (
          <Text style={{ color: colors.muted, fontSize: 12 }}>{t('tryIt.consoleEmpty')}</Text>
        ) : (
          consoleLines.map((line) => (
            <Text
              key={line.id}
              style={{
                fontSize: 12,
                fontFamily: 'monospace',
                color:
                  line.level === 'error'
                    ? '#DC2626'
                    : line.level === 'warn'
                      ? '#D97706'
                      : colors.text,
                marginBottom: 4,
              }}
            >
              {line.message}
            </Text>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  title: { fontSize: 18, fontWeight: '800', marginBottom: 4 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  shareBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  tabRow: { flexDirection: 'row', borderBottomWidth: 1, marginTop: 4 },
  tab: { paddingVertical: 10, paddingHorizontal: 12 },
  editor: {
    minHeight: 160,
    maxHeight: 220,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    fontSize: 13,
    lineHeight: 18,
  },
  sectionLabel: { fontSize: 15, fontWeight: '700', marginTop: 4 },
  previewBox: {
    height: 260,
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  previewWeb: { flex: 1, backgroundColor: 'transparent' },
  console: {
    minHeight: 72,
    maxHeight: 140,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
  },
});