import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { apiErrorMessage, fetchProgressResilient, type ProgressResponse } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { StaleDataBanner } from '@/components/ui/StaleDataBanner';
import { useThemeColors } from '@/hooks/useThemeColors';

export function ContinueCard() {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const router = useRouter();
  const [data, setData] = useState<ProgressResponse | null>(null);
  const [stale, setStale] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setError(null);
    fetchProgressResilient()
      .then(({ data: progress, stale: isStale }) => {
        setData(progress);
        setStale(isStale);
      })
      .catch((e) => {
        setData(null);
        setStale(false);
        setError(apiErrorMessage(e, t('common.error')));
      });
  };

  useEffect(() => {
    load();
  }, []);

  if (error) {
    return <ErrorBanner message={error} onDismiss={() => setError(null)} />;
  }

  if (!data?.continue) {
    return stale ? <StaleDataBanner visible /> : null;
  }

  const match = data.continue.match(/\/tutorials\/([^/]+)\/([^/?#]+)/);
  const track = match?.[1];
  const slug = match?.[2];
  if (!track || !slug) return null;

  return (
    <View>
      <StaleDataBanner visible={stale} />
      <View
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.primary },
        ]}
      >
        <Text style={[styles.title, { color: colors.text }]}>
          {t('home.continueLearning')}
        </Text>
        <Text style={{ color: colors.muted, marginBottom: 10 }}>
          {track}/{slug}
        </Text>
        <Button
          title={t('common.continue')}
          onPress={() => router.push(`/(tabs)/tutorials/${track}/${slug}` as never)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  title: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
});