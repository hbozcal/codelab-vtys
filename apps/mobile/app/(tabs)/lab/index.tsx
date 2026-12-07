import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { SqlRunner } from '@/components/sql/SqlRunner';
import { ErGraphView, type ErGraph } from '@/components/db/ErGraphView';
import {
  generateDbSchema,
  loadDbSchema,
  saveDbSchema,
  type DbGenerateResult,
} from '@/lib/api';
import { tApiError } from '@/lib/api-i18n';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import sampleDatabases from '@/assets/data/sample-databases.json';
import { useThemeColors } from '@/hooks/useThemeColors';

type SampleDb = {
  id: string;
  title: string;
  description: string;
  script: string;
  starterQuery: string;
};

export default function LabScreen() {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const router = useRouter();
  const samples = sampleDatabases as SampleDb[];
  const [tableName, setTableName] = useState('students');
  const [numericCount, setNumericCount] = useState('3');
  const [textCount, setTextCount] = useState('4');
  const [rowCount, setRowCount] = useState('10');
  const [generated, setGenerated] = useState<DbGenerateResult | null>(null);
  const [seedSql, setSeedSql] = useState<string | undefined>(undefined);
  const [runnerSql, setRunnerSql] = useState<string | undefined>(undefined);
  const [schemaTitle, setSchemaTitle] = useState('');
  const [schemaIdInput, setSchemaIdInput] = useState('');
  const [savedId, setSavedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const erGraph: ErGraph | null = useMemo(() => {
    if (generated?.er) return generated.er;
    if (generated?.tables?.length) {
      const edges: ErGraph['edges'] = [];
      for (const table of generated.tables) {
        for (const col of table.columns) {
          if (col.fk) {
            edges.push({
              fromTable: table.name,
              fromColumn: col.name,
              toTable: col.fk.table,
              toColumn: col.fk.column,
            });
          }
        }
      }
      return { tables: generated.tables, edges };
    }
    return null;
  }, [generated]);

  const onGenerate = async () => {
    setBusy(true);
    setError(null);
    setSavedId(null);
    try {
      const res = await generateDbSchema({
        tableName,
        numericCount: Number(numericCount) || 0,
        textCount: Number(textCount) || 0,
        rowCount: Number(rowCount) || 10,
      });
      setGenerated(res);
      setSeedSql(res.fullScript);
      setRunnerSql(undefined);
      setSchemaTitle(res.tableName);
    } catch (e) {
      setError(tApiError(t, e));
    } finally {
      setBusy(false);
    }
  };

  const onSave = async () => {
    if (!generated?.fullScript) return;
    setBusy(true);
    setError(null);
    try {
      const res = await saveDbSchema({
        title: schemaTitle.trim() || generated.tableName,
        script: generated.fullScript,
        preview: generated.previewRows,
      });
      setSavedId(res.id);
    } catch (e) {
      setError(tApiError(t, e));
    } finally {
      setBusy(false);
    }
  };

  const onLoad = async () => {
    const id = schemaIdInput.trim();
    if (!id) return;
    setBusy(true);
    setError(null);
    try {
      const data = await loadDbSchema(id);
      setGenerated({
        tableName: data.tables?.[0]?.name ?? data.title,
        ddl: data.script,
        dml: '',
        fullScript: data.script,
        previewRows: data.preview as DbGenerateResult['previewRows'],
        tables: data.tables,
        er: data.er,
      });
      setSeedSql(data.script);
      setRunnerSql(undefined);
      setSchemaTitle(data.title);
      setSavedId(data.id);
    } catch (e) {
      setError(tApiError(t, e));
    } finally {
      setBusy(false);
    }
  };

  const applySample = (sample: SampleDb) => {
    setGenerated({
      tableName: sample.id,
      ddl: sample.script,
      dml: '',
      fullScript: sample.script,
    });
    setSeedSql(sample.script);
    setRunnerSql(sample.starterQuery);
    setSchemaTitle(sample.title);
    setSavedId(null);
    setError(null);
  };

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: colors.text }]}>{t('lab.title')}</Text>
      <Text style={{ color: colors.muted, marginBottom: 16 }}>{t('lab.subtitle')}</Text>

      <Button
        title={t('nav.sqlPlayground')}
        variant="outline"
        onPress={() => router.push('/(tabs)/lab/sql-playground' as never)}
      />

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('lab.samples')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.samples}>
          {samples.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => applySample(s)}
              style={[styles.sampleChip, { borderColor: colors.border, backgroundColor: colors.card }]}
            >
              <Text style={{ color: colors.text, fontWeight: '700', fontSize: 13 }}>{s.title}</Text>
              <Text style={{ color: colors.muted, fontSize: 11 }} numberOfLines={2}>
                {s.description}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.form}>
        <Field label={t('lab.tableName')} value={tableName} onChange={setTableName} />
        <Field label={t('lab.numericCols')} value={numericCount} onChange={setNumericCount} keyboardType="number-pad" />
        <Field label={t('lab.textCols')} value={textCount} onChange={setTextCount} keyboardType="number-pad" />
        <Field label={t('lab.rows')} value={rowCount} onChange={setRowCount} keyboardType="number-pad" />
      </View>
      <Button title={t('lab.generate')} onPress={onGenerate} loading={busy} />
      {error ? (
        <ErrorBanner
          message={error}
          variant={error.includes('(') ? 'warning' : 'error'}
          onDismiss={() => setError(null)}
        />
      ) : null}
      {generated?.ddl ? (
        <View style={[styles.code, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <Text style={{ fontFamily: 'SpaceMono', fontSize: 12, color: colors.text }}>{generated.ddl}</Text>
        </View>
      ) : null}

      {erGraph ? (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>ER</Text>
          <ErGraphView graph={erGraph} />
        </View>
      ) : null}

      {generated?.fullScript ? (
        <View style={styles.section}>
          <Field label={t('lab.saveTitle')} value={schemaTitle} onChange={setSchemaTitle} />
          <Button title={t('lab.saveSchema')} onPress={onSave} loading={busy} />
          {savedId ? (
            <Text style={{ color: colors.muted, fontSize: 12 }}>{t('lab.savedId')}: {savedId}</Text>
          ) : null}
          <Field label={t('lab.loadId')} value={schemaIdInput} onChange={setSchemaIdInput} />
          <Button title={t('lab.loadSchema')} variant="outline" onPress={onLoad} loading={busy} />
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('lab.sqlSection')}</Text>
        <SqlRunner seedSql={seedSql} initialSql={runnerSql} />
      </View>
    </Screen>
  );
}

function Field({
  label,
  value,
  onChange,
  keyboardType,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  keyboardType?: 'number-pad';
}) {
  const colors = useThemeColors();
  return (
    <View style={{ gap: 4 }}>
      <Text style={{ color: colors.muted, fontSize: 13 }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType={keyboardType}
        autoCapitalize="none"
        style={{
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.card,
          borderRadius: 10,
          padding: 10,
          color: colors.text,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', marginBottom: 4 },
  form: { gap: 10, marginVertical: 16 },
  code: { borderWidth: 1, borderRadius: 12, padding: 12, marginTop: 12 },
  section: { marginTop: 24, gap: 10 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  samples: { gap: 8, paddingVertical: 4 },
  sampleChip: {
    width: 160,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 4,
  },
});