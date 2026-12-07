import { Text, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { getSqlFunction } from '@/lib/sql-reference';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function SqlReferenceDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const fn = getSqlFunction(id ?? '');
  const colors = useThemeColors();

  if (!fn) {
    return (
      <Screen>
        <Text style={{ color: colors.text }}>Not found</Text>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: colors.text }]}>{fn.name}</Text>
      <Text style={{ color: colors.muted }}>{fn.category}</Text>
      <Text style={[styles.section, { color: colors.text }]}>Syntax</Text>
      <Text style={{ fontFamily: 'SpaceMono', color: colors.primary }}>{fn.syntax}</Text>
      <Text style={[styles.section, { color: colors.text }]}>Description</Text>
      <Text style={{ color: colors.text }}>{fn.description}</Text>
      <Text style={[styles.section, { color: colors.text }]}>Example</Text>
      <Text style={{ fontFamily: 'SpaceMono', color: colors.text }}>{fn.example}</Text>
      <Text style={[styles.section, { color: colors.text }]}>Engines</Text>
      <Text style={{ color: colors.muted }}>SQLite: {fn.engines.sqlite}</Text>
      <Text style={{ color: colors.muted }}>PostgreSQL: {fn.engines.postgres}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 26, fontWeight: '800' },
  section: { marginTop: 16, fontWeight: '700' },
});