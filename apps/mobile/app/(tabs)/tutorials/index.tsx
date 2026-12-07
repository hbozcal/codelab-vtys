import { Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/ui/Screen';
import { CourseCard } from '@/components/tutorials/CourseCard';
import { getLessonsForTrack, getTracks } from '@/lib/catalog';
import { useProgressMap } from '@/hooks/useProgressMap';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function TutorialsIndex() {
  const { t } = useTranslation();
  const router = useRouter();
  const colors = useThemeColors();
  const { map } = useProgressMap();
  const tracks = getTracks();

  return (
    <Screen scroll>
      <Text style={{ fontSize: 28, fontWeight: '800', color: colors.text, marginBottom: 4 }}>
        {t('nav.tutorials')}
      </Text>
      <Text style={{ color: colors.muted, marginBottom: 16 }}>{t('tutorials.tracks')}</Text>
      {tracks.map((track) => {
        const lessons = getLessonsForTrack(track.id);
        const completed = lessons.filter((l) => map[`${track.id}:${l.slug}`]).length;
        return (
          <CourseCard
            key={track.id}
            track={track}
            lessonCount={lessons.length}
            completedCount={completed}
            onPress={() => router.push(`/(tabs)/tutorials/${track.id}` as never)}
          />
        );
      })}
    </Screen>
  );
}