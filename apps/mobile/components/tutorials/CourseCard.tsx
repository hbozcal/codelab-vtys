import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { TrackMeta } from '@/lib/catalog';
import { useThemeColors } from '@/hooks/useThemeColors';

type Props = {
  track: TrackMeta;
  lessonCount: number;
  completedCount?: number;
  onPress: () => void;
};

export function CourseCard({ track, lessonCount, completedCount = 0, onPress }: Props) {
  const colors = useThemeColors();
  const pct = lessonCount > 0 ? Math.round((completedCount / lessonCount) * 100) : 0;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <View style={[styles.badge, { backgroundColor: colors.primaryMuted }]}>
        <Text style={[styles.badgeText, { color: colors.primary }]}>{track.label}</Text>
      </View>
      <Text style={[styles.title, { color: colors.text }]}>{track.title}</Text>
      <Text style={[styles.desc, { color: colors.muted }]} numberOfLines={2}>
        {track.description}
      </Text>
      <View style={styles.row}>
        <View style={[styles.bar, { backgroundColor: colors.border }]}>
          <View style={[styles.fill, { width: `${pct}%`, backgroundColor: colors.primary }]} />
        </View>
        <Text style={[styles.meta, { color: colors.muted }]}>
          {completedCount}/{lessonCount}
        </Text>
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  desc: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 3,
  },
  meta: {
    fontSize: 12,
    fontWeight: '600',
  },
});