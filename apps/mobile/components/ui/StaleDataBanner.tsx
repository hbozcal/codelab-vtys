import { StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '@/hooks/useThemeColors';

type Props = {
  visible: boolean;
};

export function StaleDataBanner({ visible }: Props) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  if (!visible) return null;

  return (
    <View
      style={[
        styles.wrap,
        { backgroundColor: colors.primaryMuted, borderColor: colors.primary },
      ]}
      accessibilityRole="summary"
    >
      <Ionicons name="cloud-offline-outline" size={16} color={colors.primary} />
      <Text style={{ color: colors.text, flex: 1, fontSize: 13 }}>
        {t('connectivity.staleData')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
});