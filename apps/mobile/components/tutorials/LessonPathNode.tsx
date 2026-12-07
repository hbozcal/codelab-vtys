import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@/hooks/useThemeColors';

type Props = {
  title: string;
  index: number;
  completed?: boolean;
  active?: boolean;
  last?: boolean;
  onPress: () => void;
};

export function LessonPathNode({
  title,
  index,
  completed,
  active,
  last,
  onPress,
}: Props) {
  const colors = useThemeColors();

  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <View
          style={[
            styles.node,
            {
              borderColor: completed || active ? colors.primary : colors.border,
              backgroundColor: completed ? colors.primary : colors.card,
            },
          ]}
        >
          {completed ? (
            <Ionicons name="checkmark" size={14} color="#fff" />
          ) : (
            <Text style={{ color: active ? colors.primary : colors.muted, fontSize: 11 }}>
              {index + 1}
            </Text>
          )}
        </View>
        {!last && <View style={[styles.line, { backgroundColor: colors.border }]} />}
      </View>
      <Pressable
        onPress={onPress}
        style={[
          styles.card,
          {
            backgroundColor: colors.card,
            borderColor: active ? colors.primary : colors.border,
          },
        ]}
      >
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
          {title}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={colors.muted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 4,
  },
  rail: {
    width: 28,
    alignItems: 'center',
  },
  node: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: {
    width: 2,
    flex: 1,
    minHeight: 20,
    marginTop: 2,
  },
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
});