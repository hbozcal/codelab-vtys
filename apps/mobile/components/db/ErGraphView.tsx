import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useThemeColors } from '@/hooks/useThemeColors';

export type ErTable = {
  name: string;
  columns: Array<{
    name: string;
    type: string;
    pk?: boolean;
    fk?: { table: string; column: string };
  }>;
};

export type ErGraph = {
  tables: ErTable[];
  edges: Array<{
    fromTable: string;
    fromColumn: string;
    toTable: string;
    toColumn: string;
  }>;
};

type Props = {
  graph: ErGraph | null | undefined;
};

export function ErGraphView({ graph }: Props) {
  const colors = useThemeColors();

  if (!graph?.tables?.length) {
    return (
      <Text style={{ color: colors.muted, fontSize: 13 }}>
        ER diyagramı için tablo bulunamadı.
      </Text>
    );
  }

  return (
    <ScrollView
      horizontal
      style={[styles.wrap, { borderColor: colors.border, backgroundColor: colors.card }]}
      contentContainerStyle={styles.inner}
    >
      {graph.tables.map((t) => (
        <View key={t.name} style={[styles.card, { borderColor: colors.border }]}>
          <Text style={[styles.tableName, { color: colors.primary }]}>{t.name}</Text>
          {t.columns.map((c) => (
            <Text key={c.name} style={{ color: colors.text, fontSize: 12, fontFamily: 'SpaceMono' }}>
              {c.pk ? '🔑 ' : c.fk ? '🔗 ' : '  '}
              {c.name}: {c.type}
            </Text>
          ))}
        </View>
      ))}
      {graph.edges.length ? (
        <View style={[styles.card, { borderColor: colors.border, minWidth: 200 }]}>
          <Text style={[styles.tableName, { color: colors.primary }]}>İlişkiler</Text>
          {graph.edges.map((e, i) => (
            <Text key={i} style={{ color: colors.muted, fontSize: 11, fontFamily: 'SpaceMono' }}>
              {e.fromTable}.{e.fromColumn} → {e.toTable}.{e.toColumn}
            </Text>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderWidth: 1,
    borderRadius: 12,
    maxHeight: 220,
  },
  inner: {
    padding: 10,
    gap: 10,
    flexDirection: 'row',
  },
  card: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    minWidth: 160,
    gap: 4,
  },
  tableName: { fontWeight: '800', marginBottom: 4, fontSize: 14 },
});