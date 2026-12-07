import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { ApiError, fetchTrackExamResilient, submitCertificate } from '@/lib/api';
import type { PublicTrackExam } from '@/lib/exams';
import { tApiError } from '@/lib/api-i18n';
import { StaleDataBanner } from '@/components/ui/StaleDataBanner';
import { useThemeColors } from '@/hooks/useThemeColors';
import { useTranslation } from 'react-i18next';
import { getAuthUser } from '@/lib/session';

export default function ExamScreen() {
  const { track } = useLocalSearchParams<{ track: string }>();
  const { t } = useTranslation();
  const colors = useThemeColors();
  const router = useRouter();
  const [exam, setExam] = useState<PublicTrackExam | null>(null);
  const [staleExam, setStaleExam] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [scoreHint, setScoreHint] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const id = track?.trim();
    if (!id) {
      setLoading(false);
      setLoadError(t('certificates.examNotFound'));
      return;
    }
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    fetchTrackExamResilient(id)
      .then(({ data, stale }) => {
        if (!cancelled) {
          setExam(data);
          setStaleExam(stale);
          setLoadError(null);
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setExam(null);
          setStaleExam(false);
          setLoadError(tApiError(t, e, 'certificates.examNotFound'));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [track, t]);

  useEffect(() => {
    void getAuthUser().then((user) => {
      if (user?.displayName?.trim()) {
        setDisplayName((prev) => (prev.trim() ? prev : user.displayName));
      }
    });
  }, []);

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }

  if (!exam || loadError) {
    return (
      <Screen>
        <Text style={{ color: colors.text }}>{loadError ?? t('certificates.examNotFound')}</Text>
      </Screen>
    );
  }

  const submit = async () => {
    setError(null);
    setScoreHint(null);
    if (!displayName.trim()) {
      setError(t('certificates.nameRequired'));
      return;
    }
    setBusy(true);
    try {
      const res = await submitCertificate({
        track: exam.track,
        displayName: displayName.trim(),
        answers,
      });
      router.replace(`/certificates/verify/${res.code}` as never);
    } catch (e) {
      if (e instanceof ApiError && typeof e.details === 'object' && e.details && 'score' in (e.details as object)) {
        setScoreHint((e.details as { score?: number }).score ?? null);
      }
      setError(tApiError(t, e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll padBottom={40}>
      <StaleDataBanner visible={staleExam} />
      <Text style={[styles.title, { color: colors.text }]}>{exam.title}</Text>
      <Text style={{ color: colors.muted, marginBottom: 16 }}>
        {t('certificates.passScore')} ({exam.passPercent}%)
      </Text>

      <Text style={{ color: colors.muted, marginBottom: 4 }}>{t('certificates.nameLabel')}</Text>
      <TextInput
        value={displayName}
        onChangeText={setDisplayName}
        style={[styles.input, { borderColor: colors.border, color: colors.text }]}
      />

      {exam.questions.map((q, idx) => (
        <View key={q.id} style={styles.q}>
          <Text style={{ color: colors.text, fontWeight: '700', marginBottom: 8 }}>
            {idx + 1}. {q.prompt}
          </Text>
          {q.options.map((opt) => {
            const selected = answers[q.id] === opt.id;
            return (
              <Pressable
                key={opt.id}
                onPress={() => setAnswers((a) => ({ ...a, [q.id]: opt.id }))}
                style={[
                  styles.opt,
                  {
                    borderColor: selected ? colors.primary : colors.border,
                    backgroundColor: selected ? colors.primaryMuted : colors.card,
                  },
                ]}
              >
                <Text style={{ color: colors.text }}>{opt.text}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}

      {scoreHint !== null ? (
        <Text style={{ color: colors.muted }}>
          {t('certificates.scoreLabel', { score: scoreHint })}
        </Text>
      ) : null}
      {error ? <Text style={{ color: colors.primary }}>{error}</Text> : null}
      <Button title={t('common.submit')} onPress={submit} loading={busy} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
  },
  q: { marginBottom: 20 },
  opt: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 6,
  },
});