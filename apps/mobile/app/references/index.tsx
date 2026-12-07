import { Pressable, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function ReferencesIndex() {
  const colors = useThemeColors();
  const router = useRouter();
  return (
    <Screen scroll>
      <Text style={[styles.title, { color: colors.text }]}>References</Text>
      <Pressable
        onPress={() => router.push('/references/sql' as never)}
        style={[styles.card, { borderColor: colors.border, backgroundColor: colors.card }]}
      >
        <Text style={{ color: colors.text, fontWeight: '700', fontSize: 18 }}>SQL Functions</Text>
        <Text style={{ color: colors.muted, marginTop: 4 }}>
          Syntax, examples, and engine notes.
        </Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', marginBottom: 16 },
  card: { borderWidth: 1, borderRadius: 14, padding: 16 },
});