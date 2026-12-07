import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/ui/Screen';
import { listExercisesResilient, type PublicExercise } from '@/lib/exercises';
import { useThemeColors } from '@/hooks/useThemeColors';
import { Pressable } from 'react-native';

const typeLabelKey: Record<string, string> = {
  'multiple-choice': 'exercises.typeMcq',
  'fill-blank': 'exercises.typeFill',
  'sql-assert': 'exercises.typeSql',
};

export default function ExercisesIndex() {
  const [exercises, setExercises] = useState<PublicExercise[]>([]);
  const [loading, setLoading] = useState(true);
  const colors = useThemeColors();
  const router = useRouter();
  const { t } = useTranslation();

  useEffect(() => {
    let cancelled = false;
    listExercisesResilient()
      .then(({ exercises: list }) => {
        if (!cancelled) setExercises(list);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: colors.text }]}>{t('exercises.title')}</Text>
      <Text style={{ color: colors.muted, marginBottom: 16 }}>{t('exercises.subtitle')}</Text>
      {loading ? <ActivityIndicator color={colors.primary} /> : null}
      {exercises.map((ex) => (
        <Pressable
          key={ex.id}
          onPress={() => router.push(`/exercises/${ex.id}` as never)}
          style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <View style={styles.badges}>
            <Text style={[styles.badge, { color: colors.primary }]}>{ex.track}</Text>
            <Text style={{ color: colors.muted, fontSize: 12 }}>
              {t(typeLabelKey[ex.type] ?? 'exercises.typeMcq')}
            </Text>
          </View>
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>{ex.title}</Text>
          <Text style={{ color: colors.muted, marginTop: 4 }}>{ex.summary}</Text>
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', marginBottom: 6 },
  card: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 10 },
  badges: { flexDirection: 'row', gap: 8, marginBottom: 6, alignItems: 'center' },
  badge: { fontWeight: '700', fontSize: 12 },
});