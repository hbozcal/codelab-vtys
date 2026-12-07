import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '@/hooks/useThemeColors';

type Props = {
  online: boolean | null;
  checking?: boolean;
  onPress?: () => void;
};

export function ConnectivityChip({ online, checking, onPress }: Props) {
  const { t } = useTranslation();
  const colors = useThemeColors();

  const label =
    checking && online === null
      ? t('connectivity.checking')
      : online
        ? t('connectivity.online')
        : t('connectivity.offline');

  const bg =
    online === null
      ? colors.card
      : online
        ? colors.primaryMuted
        : '#FEE2E2';
  const fg =
    online === null ? colors.muted : online ? colors.primary : '#991B1B';

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={[styles.chip, { backgroundColor: bg, borderColor: colors.border }]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      {checking ? <ActivityIndicator size="small" color={fg} /> : null}
      <Text style={{ color: fg, fontWeight: '700', fontSize: 12 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
});