import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Markdown from 'react-native-markdown-display';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import * as WebBrowser from 'expo-web-browser';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { TutorSheet } from '@/components/ai/TutorSheet';
import { SqlRunner } from '@/components/sql/SqlRunner';
import { WebLessonView } from '@/components/WebLessonView';
import { getLesson, lessonNeighbors } from '@/lib/catalog';
import { markLessonComplete } from '@/lib/api';
import { webPath } from '@/lib/config';
import { useProgressMap } from '@/hooks/useProgressMap';
import { useThemeColors } from '@/hooks/useThemeColors';
import { isFeatureEnabled } from '@/lib/feature-flags';

type LessonTab = 'summary' | 'full';

export default function LessonDetailScreen() {
  const { track, slug } = useLocalSearchParams<{ track: string; slug: string }>();
  const lesson = getLesson(track ?? '', slug ?? '');
  const { t } = useTranslation();
  const colors = useThemeColors();
  const router = useRouter();
  const { map, reload } = useProgressMap();
  const [tutorOpen, setTutorOpen] = useState(false);
  const [tab, setTab] = useState<LessonTab>('summary');
  const [busy, setBusy] = useState(false);
  const neighbors = lessonNeighbors(track ?? '', slug ?? '');
  const completed = !!map[`${track}:${slug}`];
  const isSqlTrack = track === 'sql' || track === 'mysql' || track === 'postgresql';
  const fullLessonUrl = webPath(`/tutorials/${track}/${slug}`);

  if (!lesson) {
    return (
      <Screen>
        <Text style={{ color: colors.text }}>Lesson not found</Text>
      </Screen>
    );
  }

  const markdown = lesson.bodyText?.replace(/&lt;/g, '<').replace(/&gt;/g, '>') ?? lesson.summary ?? '';

  const onComplete = async () => {
    setBusy(true);
    try {
      await markLessonComplete(track!, slug!);
      await reload();
    } finally {
      setBusy(false);
    }
  };

  const openFullInBrowser = async () => {
    await WebBrowser.openBrowserAsync(fullLessonUrl);
  };

  return (
    <Screen scroll>
      <Text style={{ fontSize: 12, color: colors.primary, fontWeight: '700' }}>{track}</Text>
      <Text style={[styles.title, { color: colors.text }]}>{lesson.title}</Text>
      {lesson.summary ? (
        <Text style={{ color: colors.muted, marginBottom: 12 }}>{lesson.summary}</Text>
      ) : null}

      <Button
        title={t('tutorials.openFullWeb')}
        onPress={openFullInBrowser}
        style={{ marginBottom: 12 }}
      />
      <Pressable onPress={() => Linking.openURL(fullLessonUrl)}>
        <Text style={{ color: colors.primary, fontSize: 13, marginBottom: 12 }}>{fullLessonUrl}</Text>
      </Pressable>

      <View style={styles.tabs}>
        {(['summary', 'full'] as const).map((key) => (
          <Pressable
            key={key}
            onPress={() => setTab(key)}
            style={[
              styles.tab,
              {
                borderColor: tab === key ? colors.primary : colors.border,
                backgroundColor: tab === key ? colors.primaryMuted : colors.card,
              },
            ]}
          >
            <Text style={{ color: colors.text, fontWeight: tab === key ? '700' : '500' }}>
              {key === 'summary' ? t('tutorials.tabSummary') : t('tutorials.tabFull')}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.actions}>
        {isFeatureEnabled('aiTutor') ? (
          <Button title={t('aiTutor.open')} variant="outline" onPress={() => setTutorOpen(true)} />
        ) : null}
        <Button
          title={completed ? t('tutorials.completed') : t('tutorials.complete')}
          onPress={onComplete}
          loading={busy}
        />
      </View>

      {tab === 'summary' ? (
        <Markdown
          style={{
            body: { color: colors.text },
            heading1: { color: colors.text },
            heading2: { color: colors.text },
            code_inline: { backgroundColor: colors.primaryMuted },
          }}
        >
          {markdown}
        </Markdown>
      ) : (
        <WebLessonView uri={fullLessonUrl} />
      )}

      {isSqlTrack ? (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>SQL</Text>
          <SqlRunner initialSql="SELECT 1;" compact />
        </View>
      ) : null}

      <View style={styles.section}>
        <Button
          title={t('nav.tryIt')}
          variant="ghost"
          onPress={() =>
            router.push(`/tryit?track=${track}&slug=${slug}` as never)
          }
        />
      </View>

      <View style={styles.navRow}>
        {neighbors.prev ? (
          <Button
            title={t('common.previous')}
            variant="outline"
            onPress={() =>
              router.replace(`/(tabs)/tutorials/${track}/${neighbors.prev!.slug}` as never)
            }
          />
        ) : null}
        {neighbors.next ? (
          <Button
            title={t('common.next')}
            onPress={() =>
              router.replace(`/(tabs)/tutorials/${track}/${neighbors.next!.slug}` as never)
            }
          />
        ) : null}
      </View>

      <TutorSheet
        visible={tutorOpen}
        onClose={() => setTutorOpen(false)}
        track={track}
        slug={slug}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', marginBottom: 8 },
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  tab: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  section: { marginTop: 20, gap: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  navRow: { flexDirection: 'row', gap: 8, marginTop: 24 },
});