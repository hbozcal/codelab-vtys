import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { runSql } from '@/lib/api';
import { tApiError } from '@/lib/api-i18n';
import { matrixToObjects } from '@/lib/sql-api-rows';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { useThemeColors } from '@/hooks/useThemeColors';

export type SqlRowSet = {
  columns: string[];
  rows: Record<string, unknown>[];
};

type Props = {
  initialSql?: string;
  seedSql?: string;
  compact?: boolean;
  onSqlChange?: (sql: string) => void;
  onLastRowSet?: (set: SqlRowSet | null) => void;
};

export function SqlRunner({
  initialSql = 'SELECT 1 AS ok;',
  seedSql,
  compact,
  onSqlChange,
  onLastRowSet,
}: Props) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [sql, setSql] = useState(initialSql);
  const [output, setOutput] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offlineBanner, setOfflineBanner] = useState<string | null>(null);

  useEffect(() => {
    if (seedSql?.trim()) {
      void import('@/lib/offline-cache').then(({ writeCachedSeedSql }) =>
        writeCachedSeedSql(seedSql)
      );
    }
  }, [seedSql]);

  const onRun = async () => {
    setBusy(true);
    setError(null);
    setOfflineBanner(null);
    setOutput('');
    onLastRowSet?.(null);
    try {
      const res = await runSql(sql, seedSql);
      if (res.offline) {
        setOfflineBanner(t('sql.offlineRun'));
      }
      let lastRows: SqlRowSet | null = null;
      const lines = (res.results ?? []).map((r, i) => {
        if (r.error) return `#${i + 1} ERROR: ${r.error}`;
        const cols = r.columns?.join(' | ') ?? '';
        const rows =
          r.rows?.map((row) => row.map((c) => String(c ?? 'NULL')).join(' | ')).join('\n') ??
          '';
        if (r.columns && r.rows && !r.error) {
          lastRows = {
            columns: r.columns,
            rows: matrixToObjects(r.columns, r.rows as unknown[][]),
          };
        }
        return [`#${i + 1} ${r.command}`, cols, rows].filter(Boolean).join('\n');
      });
      onLastRowSet?.(lastRows);
      setOutput(res.message ? `${res.message}\n\n${lines.join('\n\n')}` : lines.join('\n\n'));
    } catch (e) {
      setError(tApiError(t, e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <TextInput
        style={[
          styles.editor,
          compact && styles.editorCompact,
          { color: colors.text, borderColor: colors.border, backgroundColor: colors.card },
        ]}
        multiline
        autoCapitalize="none"
        autoCorrect={false}
        value={sql}
        onChangeText={(v) => {
          setSql(v);
          onSqlChange?.(v);
        }}
        textAlignVertical="top"
      />
      <Button title={t('common.run')} onPress={onRun} loading={busy} />
      {offlineBanner ? (
        <ErrorBanner message={offlineBanner} variant="warning" onDismiss={() => setOfflineBanner(null)} />
      ) : null}
      {error ? (
        <ErrorBanner
          message={error}
          variant={error.includes('(') ? 'warning' : 'error'}
          onDismiss={() => setError(null)}
        />
      ) : null}
      {output ? (
        <ScrollView style={[styles.out, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <Text style={{ fontFamily: 'SpaceMono', fontSize: 12, color: colors.text }}>
            {output}
          </Text>
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  editor: {
    minHeight: 120,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontFamily: 'SpaceMono',
    fontSize: 13,
  },
  editorCompact: { minHeight: 80 },
  out: {
    maxHeight: 200,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  err: { fontSize: 13 },
});