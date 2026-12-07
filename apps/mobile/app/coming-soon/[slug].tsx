import { useLocalSearchParams } from 'expo-router';
import { Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/ui/Screen';
import { webPath } from '@/lib/config';
import { useThemeColors } from '@/hooks/useThemeColors';
import { WebLessonView } from '@/components/WebLessonView';

export default function ComingSoonScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <Screen padBottom={24}>
      <Text style={[styles.title, { color: colors.text }]}>
        {t('more.comingSoon')}: {slug}
      </Text>
      <WebLessonView uri={webPath(`/coming-soon/${slug}`)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
});