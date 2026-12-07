import { useLocalSearchParams } from 'expo-router';
import { Text, StyleSheet } from 'react-native';
import { Screen } from '@/components/ui/Screen';
import { WebLessonView } from '@/components/WebLessonView';
import { webPath } from '@/lib/config';
import { useThemeColors } from '@/hooks/useThemeColors';

const titles: Record<string, string> = {
  privacy: 'Privacy',
  terms: 'Terms',
  cookies: 'Cookies',
};

export default function LegalScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const colors = useThemeColors();
  return (
    <Screen padBottom={24}>
      <Text style={[styles.title, { color: colors.text }]}>
        {titles[slug ?? ''] ?? slug}
      </Text>
      <WebLessonView uri={webPath(`/legal/${slug}`)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', marginBottom: 8, paddingHorizontal: 4 },
});