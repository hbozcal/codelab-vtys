import { ScrollView, StyleSheet, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemeColors } from '@/hooks/useThemeColors';

type Props = ViewProps & {
  scroll?: boolean;
  padBottom?: number;
};

export function Screen({ scroll, padBottom = 88, style, children, ...rest }: Props) {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const padding = {
    paddingTop: insets.top + 12,
    paddingBottom: insets.bottom + padBottom,
    paddingHorizontal: 16,
  };

  if (scroll) {
    return (
      <ScrollView
        style={[styles.flex, { backgroundColor: colors.background }]}
        contentContainerStyle={[padding, style]}
        keyboardShouldPersistTaps="handled"
        {...rest}
      >
        {children}
      </ScrollView>
    );
  }

  return (
    <View
      style={[styles.flex, { backgroundColor: colors.background }, padding, style]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});