import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/ui/Screen';
import { listSqlFunctions, sqlCategories } from '@/lib/sql-reference';
import { useThemeColors } from '@/hooks/useThemeColors';

export default function SqlReferenceIndex() {
  const colors = useThemeColors();
  const router = useRouter();
  const cats = sqlCategories();

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: colors.text }]}>SQL Functions</Text>
      {cats.map((cat) => (
        <View key={cat} style={{ marginBottom: 16 }}>
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>{cat}</Text>
          {listSqlFunctions()
            .filter((f) => f.category === cat)
            .map((f) => (
              <Pressable key={f.id} onPress={() => router.push(`/references/sql/${f.id}` as never)}>
                <Text style={{ color: colors.primary, fontFamily: 'SpaceMono', marginTop: 8 }}>
                  {f.name}
                </Text>
                <Text style={{ color: colors.muted, fontSize: 13 }}>{f.description}</Text>
              </Pressable>
            ))}
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', marginBottom: 16 },
});