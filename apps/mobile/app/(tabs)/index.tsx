import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { ContinueCard } from '@/components/progress/ContinueCard';
import { getTracks } from '@/lib/catalog';
import { useThemeColors } from '@/hooks/useThemeColors';
import { ConnectivityChip } from '@/components/ui/ConnectivityChip';
import { useApiHealth } from '@/hooks/useApiHealth';

const features = [
  'feature1',
  'feature2',
  'feature3',
  'feature4',
  'feature5',
  'feature6',
] as const;

export default function HomeScreen() {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const router = useRouter();
  const tracks = getTracks();
  const { online, checking, refresh } = useApiHealth();

  return (
    <Screen scroll>
      <ConnectivityChip
        online={online}
        checking={checking}
        onPress={() => void refresh()}
      />
      <Text style={[styles.eyebrow, { color: colors.primary, marginTop: 10 }]}>
        {t('home.eyebrow')}
      </Text>
      <Text style={[styles.title, { color: colors.text }]}>{t('home.title')}</Text>
      <Text style={[styles.sub, { color: colors.muted }]}>
        {t('home.subtitle')}{' '}
        <Text style={{ fontWeight: '700', color: colors.text }}>{t('home.subtitleBold')}</Text>
      </Text>

      <View style={styles.features}>
        {features.map((key) => (
          <View key={key} style={styles.featRow}>
            <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
            <Text style={{ color: colors.text, flex: 1 }}>{t(`home.${key}`)}</Text>
          </View>
        ))}
      </View>

      <View style={styles.cta}>
        <Button title={t('home.ctaSql')} onPress={() => router.push('/(tabs)/tutorials/sql' as never)} />
        <Button
          title={t('home.ctaDbLab')}
          variant="outline"
          onPress={() => router.push('/(tabs)/lab' as never)}
        />
      </View>

      <ContinueCard />

      <View
        style={[
          styles.aside,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={{ color: colors.muted }}>{t('home.progressAside')}</Text>
        <Text style={[styles.stat, { color: colors.primary }]}>{tracks.length}</Text>
        <Text style={{ color: colors.muted, marginBottom: 8 }}>{t('home.activeTracks')}</Text>
        {tracks.slice(0, 4).map((track) => (
          <Text
            key={track.id}
            style={{ color: colors.primary, marginBottom: 6, fontWeight: '600' }}
            onPress={() => router.push(`/(tabs)/tutorials/${track.id}` as never)}
          >
            {track.label} »
          </Text>
        ))}
        <Button
          title={t('home.ctaExercises')}
          variant="outline"
          onPress={() => router.push('/exercises' as never)}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  title: { fontSize: 34, fontWeight: '800', marginBottom: 8 },
  sub: { fontSize: 16, lineHeight: 24, marginBottom: 16 },
  features: { gap: 8, marginBottom: 16 },
  featRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  cta: { gap: 10, marginBottom: 20 },
  aside: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    marginTop: 8,
  },
  stat: { fontSize: 36, fontWeight: '800', marginVertical: 4 },
});