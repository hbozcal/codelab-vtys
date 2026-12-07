import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Share, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { webPath } from '@/lib/config';
import { shareCertificatePdf } from '@/lib/certificate-pdf';
import { getTrack } from '@/lib/catalog';
import {
  ApiError,
  fetchCertificate,
  type CertificateRecord,
} from '@/lib/api';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function VerifyCertificateScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [cert, setCert] = useState<CertificateRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!code) {
      setError(t('certificates.noCode'));
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fetchCertificate(code);
      setCert(data);
    } catch (e) {
      setCert(null);
      setError(
        e instanceof ApiError ? e.message : t('common.error')
      );
    } finally {
      setLoading(false);
    }
  }, [code, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const verifyUri = webPath(`/certificates/verify/${code ?? ''}`);
  const trackLabel = cert
    ? getTrack(cert.track)?.label ?? cert.track
    : '';
  const issuedAt = cert
    ? new Date(cert.createdAt).toLocaleDateString()
    : '';

  const onShare = async () => {
    await Share.share({ message: verifyUri, title: t('certificates.shareTitle') });
  };

  const onPdf = async () => {
    if (!cert) return;
    await shareCertificatePdf({
      displayName: cert.displayName,
      track: trackLabel,
      score: cert.score,
      code: cert.code,
      issuedAt,
    });
  };

  const copyCode = async () => {
    if (code) await Clipboard.setStringAsync(String(code));
  };

  return (
    <Screen scroll padBottom={40}>
      {loading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : error ? (
        <View style={styles.center}>
          <Text style={{ color: colors.muted, textAlign: 'center' }}>{error}</Text>
          <Button
            title={t('common.retry')}
            variant="outline"
            onPress={() => void load()}
            style={{ marginTop: 12 }}
          />
        </View>
      ) : cert ? (
        <>
          <View
            style={[
              styles.cert,
              { borderColor: colors.primary, backgroundColor: colors.card },
            ]}
          >
            <Text
              style={{
                color: colors.primary,
                fontWeight: '700',
                letterSpacing: 2,
              }}
            >
              {t('certificates.brand')}
            </Text>
            <Text style={[styles.h1, { color: colors.text }]}>
              {t('certificates.participationTitle')}
            </Text>
            <Text style={[styles.name, { color: colors.text }]}>
              {cert.displayName}
            </Text>
            <Text style={{ color: colors.muted, marginTop: 8, textAlign: 'center' }}>
              {trackLabel} — %{cert.score}
            </Text>
            <Text style={{ color: colors.muted, marginTop: 8 }}>
              {t('certificates.verify')}:{' '}
              <Text style={{ fontFamily: 'SpaceMono' }}>{cert.code}</Text>
            </Text>
            <Text style={{ color: colors.muted, marginTop: 4 }}>{issuedAt}</Text>
          </View>

          <View style={styles.actions}>
            <Button title={t('common.share')} variant="outline" onPress={onShare} />
            <Button title={t('common.copyCode')} variant="outline" onPress={copyCode} />
            <Button title={t('certificates.pdf')} onPress={onPdf} />
          </View>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  cert: {
    borderWidth: 2,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  h1: { fontSize: 26, fontWeight: '800', marginTop: 8 },
  name: { fontSize: 22, fontWeight: '600', marginTop: 16 },
  actions: { gap: 8, marginBottom: 16 },
  center: { alignItems: 'center', marginTop: 40, paddingHorizontal: 16 },
});
