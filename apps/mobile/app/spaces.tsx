import { Linking, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { WebLessonView } from '@/components/WebLessonView';
import { webPath } from '@/lib/config';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function SpacesScreen() {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <Screen scroll padBottom={24}>
      <Text style={[styles.title, { color: colors.text }]}>{t('spaces.title')}</Text>
      <Text style={[styles.subtitle, { color: colors.primary }]}>{t('spaces.subtitle')}</Text>
      <Text style={{ color: colors.muted, marginBottom: 16 }}>{t('spaces.body')}</Text>
      <View style={{ marginBottom: 16 }}>
        <Button
          title={t('spaces.openWeb')}
          variant="outline"
          onPress={() => Linking.openURL(webPath('/spaces'))}
        />
      </View>
      <WebLessonView uri={webPath('/spaces')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', marginBottom: 6 },
  subtitle: { fontSize: 15, fontWeight: '700', marginBottom: 8 },
});