import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { SqlRunner, type SqlRowSet } from '@/components/sql/SqlRunner';
import { tApiError } from '@/lib/api-i18n';
import {
  gradeExerciseRemote,
  getExerciseFromList,
  getExerciseLocal,
  listExercisesResilient,
  type PublicExercise,
} from '@/lib/exercises';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function ExerciseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const exerciseId = id ?? '';
  const colors = useThemeColors();
  const { t } = useTranslation();
  const [ex, setEx] = useState<PublicExercise | null>(null);
  const [loading, setLoading] = useState(true);
  const [answer, setAnswer] = useState('');
  const [selected, setSelected] = useState<number | null>(null);
  const [sqlText, setSqlText] = useState('');
  const [lastRows, setLastRows] = useState<SqlRowSet | null>(null);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    listExercisesResilient()
      .then(({ exercises }) => {
        if (cancelled) return;
        const found =
          getExerciseFromList(exerciseId, exercises) ?? getExerciseLocal(exerciseId) ?? null;
        setEx(found);
        if (found?.type === 'sql-assert') {
          setSqlText(found.starterSql ?? '');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [exerciseId]);

  if (loading) {
    return (
      <Screen>
        <ActivityIndicator color={colors.primary} />
      </Screen>
    );
  }

  if (!ex) {
    return (
      <Screen>
        <Text style={{ color: colors.text }}>{t('common.notFound')}</Text>
      </Screen>
    );
  }

  const check = async () => {
    setChecking(true);
    setFeedback(null);
    try {
      if (ex.type === 'multiple-choice') {
        if (selected === null) {
          setFeedback({ correct: false, message: t('exercises.pickOption') });
          return;
        }
        const r = await gradeExerciseRemote(ex.id, { selectedIndex: selected });
        setFeedback({ correct: r.correct, message: r.message });
      } else if (ex.type === 'fill-blank') {
        const r = await gradeExerciseRemote(ex.id, { answer });
        setFeedback({ correct: r.correct, message: r.message });
      } else if (ex.type === 'sql-assert') {
        if (!lastRows && !sqlText.trim()) {
          setFeedback({
            correct: false,
            message: t('exercises.sqlRunFirst'),
          });
          return;
        }
        const r = await gradeExerciseRemote(ex.id, {
          sql: sqlText,
          resultRows: lastRows?.rows,
        });
        setFeedback({ correct: r.correct, message: r.message });
      }
    } catch (e) {
      setFeedback({
        correct: false,
        message: tApiError(t, e),
      });
    } finally {
      setChecking(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={{ color: colors.primary, fontWeight: '700' }}>{ex.track}</Text>
      <Text style={[styles.title, { color: colors.text }]}>{ex.title}</Text>

      {ex.type === 'multiple-choice' ? (
        <>
          <Text style={{ color: colors.text, marginBottom: 12 }}>{ex.question}</Text>
          {ex.options.map((opt, i) => (
            <Pressable
              key={opt}
              onPress={() => setSelected(i)}
              style={[
                styles.opt,
                {
                  borderColor: selected === i ? colors.primary : colors.border,
                  backgroundColor: colors.card,
                },
              ]}
            >
              <Text style={{ color: colors.text }}>{opt}</Text>
            </Pressable>
          ))}
        </>
      ) : null}

      {ex.type === 'fill-blank' ? (
        <>
          <Text style={{ color: colors.text, marginBottom: 8 }}>{ex.prompt}</Text>
          <TextInput
            value={answer}
            onChangeText={setAnswer}
            style={[styles.input, { borderColor: colors.border, color: colors.text }]}
          />
        </>
      ) : null}

      {ex.type === 'sql-assert' ? (
        <>
          <Text style={{ color: colors.text, marginBottom: 8 }}>{ex.prompt}</Text>
          <SqlRunner
            initialSql={ex.starterSql ?? 'SELECT 1;'}
            seedSql={ex.setupSql}
            onSqlChange={setSqlText}
            onLastRowSet={setLastRows}
          />
        </>
      ) : null}

      <Button
        title={t('common.check')}
        onPress={check}
        disabled={checking}
        style={{ marginTop: 12 }}
      />
      {feedback ? (
        <Text
          style={{
            color: feedback.correct ? colors.primary : colors.muted,
            marginTop: 8,
            fontWeight: feedback.correct ? '700' : '400',
          }}
        >
          {feedback.message}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', marginBottom: 12 },
  opt: { borderWidth: 1, borderRadius: 10, padding: 10, marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 10, padding: 10 },
});