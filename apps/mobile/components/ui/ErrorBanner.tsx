import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@/hooks/useThemeColors';

type Props = {
  message: string;
  onDismiss?: () => void;
  variant?: 'error' | 'warning';
};

export function ErrorBanner({ message, onDismiss, variant = 'error' }: Props) {
  const colors = useThemeColors();
  const bg = variant === 'warning' ? colors.primaryMuted : '#FEE2E2';
  const border = variant === 'warning' ? colors.primary : '#FECACA';
  const fg = variant === 'warning' ? colors.text : '#991B1B';

  if (!message) return null;

  return (
    <View style={[styles.wrap, { backgroundColor: bg, borderColor: border }]}>
      <Ionicons
        name={variant === 'warning' ? 'time-outline' : 'alert-circle-outline'}
        size={18}
        color={fg}
      />
      <Text style={[styles.text, { color: fg }]} accessibilityRole="alert">
        {message}
      </Text>
      {onDismiss ? (
        <Pressable onPress={onDismiss} hitSlop={8} accessibilityLabel="Dismiss">
          <Ionicons name="close" size={18} color={fg} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginVertical: 8,
  },
  text: { flex: 1, fontSize: 13, lineHeight: 18 },
});