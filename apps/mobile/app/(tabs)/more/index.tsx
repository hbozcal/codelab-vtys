import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/ui/Screen';
import { setAppLocale, type AppLocale } from '@/i18n';
import { useThemeColors } from '@/hooks/useThemeColors';
import { isFeatureEnabled } from '@/lib/feature-flags';
import { ConnectivityChip } from '@/components/ui/ConnectivityChip';
import { useApiHealth } from '@/hooks/useApiHealth';

type Item = {
  labelKey: string;
  icon: keyof typeof Ionicons.glyphMap;
  href?: string;
  onPress?: () => void;
  hidden?: boolean;
};

export default function MoreScreen() {
  const { t, i18n } = useTranslation();
  const colors = useThemeColors();
  const router = useRouter();
  const { online, checking, refresh } = useApiHealth();

  const items: Item[] = [
    { labelKey: 'nav.exercises', icon: 'barbell', href: '/exercises' },
    { labelKey: 'nav.references', icon: 'library', href: '/references' },
    { labelKey: 'nav.tryIt', icon: 'code-slash', href: '/tryit' },
    {
      labelKey: 'nav.spaces',
      icon: 'people',
      href: '/spaces',
      hidden: !isFeatureEnabled('spaces'),
    },
    {
      labelKey: 'nav.upgrade',
      icon: 'rocket',
      href: '/upgrade',
      hidden: !isFeatureEnabled('upgrade'),
    },
    {
      labelKey: 'nav.signIn',
      icon: 'log-in',
      href: '/signin',
      hidden: !isFeatureEnabled('signin'),
    },
    { labelKey: 'nav.signUp', icon: 'person-add', href: '/signup' },
    { labelKey: 'more.legal', icon: 'document-text', href: '/legal/privacy' },
    {
      labelKey: 'more.comingSoon',
      icon: 'time',
      href: '/coming-soon/spaces-pro',
    },
  ];

  const toggleLocale = async () => {
    const next: AppLocale = i18n.language === 'tr' ? 'en' : 'tr';
    await setAppLocale(next);
  };

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: colors.text }]}>{t('more.title')}</Text>

      <ConnectivityChip
        online={online}
        checking={checking}
        onPress={() => void refresh()}
      />
      <View style={{ height: 12 }} />

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={{ color: colors.muted, marginBottom: 8 }}>{t('footer.language')}</Text>
        <Pressable onPress={toggleLocale} style={styles.langRow}>
          <Ionicons name="language" size={20} color={colors.primary} />
          <Text style={{ color: colors.text, fontWeight: '600' }}>
            {i18n.language === 'tr' ? t('footer.localeEn') : t('footer.localeTr')}
          </Text>
        </Pressable>
      </View>

      {items
        .filter((i) => !i.hidden)
        .map((item) => (
          <Pressable
            key={item.labelKey}
            onPress={() => item.href && router.push(item.href as never)}
            style={({ pressed }) => [
              styles.row,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                opacity: pressed ? 0.9 : 1,
              },
            ]}
          >
            <Ionicons name={item.icon} size={22} color={colors.primary} />
            <Text style={{ flex: 1, color: colors.text, fontWeight: '600' }}>
              {t(item.labelKey)}
            </Text>
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
        ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '800', marginBottom: 16 },
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  langRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
});