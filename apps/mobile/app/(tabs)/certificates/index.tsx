import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { listExamTracks } from '@/lib/exams';
import { getTrack } from '@/lib/catalog';
import { useThemeColors } from '@/hooks/useThemeColors';
import { isFeatureEnabled } from '@/lib/feature-flags';

export default function CertificatesScreen() {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const router = useRouter();
  const [code, setCode] = useState('');
  const tracks = listExamTracks();

  if (!isFeatureEnabled('certificates')) {
    return (
      <Screen>
        <Text style={{ color: colors.muted }}>Certificates disabled</Text>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: colors.text }]}>{t('certificates.title')}</Text>
      <Text style={{ color: colors.muted, marginBottom: 20 }}>{t('certificates.description')}</Text>
      <Text style={{ color: colors.muted, marginBottom: 16 }}>{t('certificates.passScore')}</Text>

      {tracks.map((trackId) => {
        const meta = getTrack(trackId);
        return (
          <View
            key={trackId}
            style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Text style={{ fontWeight: '700', color: colors.text }}>
              {meta?.title ?? trackId}
            </Text>
            <Button
              title={t('certificates.takeExam')}
              onPress={() => router.push(`/certificates/exam/${trackId}` as never)}
              style={{ marginTop: 10 }}
            />
          </View>
        );
      })}

      <View style={[styles.verifyBox, { borderColor: colors.border }]}>
        <Text style={{ color: colors.text, fontWeight: '600', marginBottom: 8 }}>
          {t('certificates.verify')}
        </Text>
        <TextInput
          value={code}
          onChangeText={setCode}
          placeholder={t('certificates.verifyPrompt')}
          placeholderTextColor={colors.muted}
          autoCapitalize="characters"
          style={{
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 10,
            padding: 10,
            color: colors.text,
            marginBottom: 8,
          }}
        />
        <Button
          title={t('common.verify')}
          variant="outline"
          onPress={() => code.trim() && router.push(`/certificates/verify/${code.trim()}` as never)}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', marginBottom: 6 },
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  verifyBox: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
  },
});