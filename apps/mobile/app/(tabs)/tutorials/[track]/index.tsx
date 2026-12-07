import { Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/ui/Screen';
import { LessonPathNode } from '@/components/tutorials/LessonPathNode';
import { getLessonsForTrack, getTrack } from '@/lib/catalog';
import { useProgressMap } from '@/hooks/useProgressMap';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function TrackLessonsScreen() {
  const { track: trackId } = useLocalSearchParams<{ track: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { map } = useProgressMap();
  const track = getTrack(trackId ?? '');
  const lessons = getLessonsForTrack(trackId ?? '');

  if (!track) {
    return (
      <Screen>
        <Text style={{ color: colors.text }}>Track not found</Text>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={{ fontSize: 12, color: colors.primary, fontWeight: '700' }}>
        {track.label}
      </Text>
      <Text style={{ fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: 6 }}>
        {track.title}
      </Text>
      <Text style={{ color: colors.muted, marginBottom: 16 }}>{track.description}</Text>
      <Text style={{ fontWeight: '700', color: colors.text, marginBottom: 8 }}>
        {t('tutorials.lessons')}
      </Text>
      {lessons.map((lesson, index) => (
        <LessonPathNode
          key={lesson.slug}
          title={lesson.title}
          index={index}
          completed={!!map[`${track.id}:${lesson.slug}`]}
          last={index === lessons.length - 1}
          onPress={() =>
            router.push(`/(tabs)/tutorials/${track.id}/${lesson.slug}` as never)
          }
        />
      ))}
    </Screen>
  );
}