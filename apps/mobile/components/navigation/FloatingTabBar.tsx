import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useThemeColors } from '@/hooks/useThemeColors';

const TAB_META: Record<
  string,
  { labelKey: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  index: { labelKey: 'nav.home', icon: 'home' },
  tutorials: { labelKey: 'nav.tutorials', icon: 'book' },
  lab: { labelKey: 'nav.lab', icon: 'flask' },
  certificates: { labelKey: 'nav.certificates', icon: 'ribbon' },
  more: { labelKey: 'nav.more', icon: 'grid' },
};

export type FloatingTabBarProps = {
  state: { index: number; routes: { key: string; name: string }[] };
  navigateToTab: (routeKey: string) => void;
};

export function FloatingTabBar({ state, navigateToTab }: FloatingTabBarProps) {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const { t } = useTranslation();

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]} pointerEvents="box-none">
      <View
        style={[
          styles.pill,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            shadowColor: colors.dark ? '#000' : '#0f172a',
          },
        ]}
      >
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const meta = TAB_META[route.name] ?? {
            labelKey: route.name,
            icon: 'ellipse' as const,
          };

          const label = t(meta.labelKey);
          return (
            <Pressable
              key={route.key}
              onPress={() => navigateToTab(route.key)}
              style={styles.tab}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: focused }}
            >
              <View
                style={[
                  styles.iconBg,
                  focused && { backgroundColor: colors.primaryMuted },
                ]}
              >
                <Ionicons
                  name={meta.icon}
                  size={20}
                  color={focused ? colors.primary : colors.muted}
                />
              </View>
              <Text
                style={[
                  styles.label,
                  { color: focused ? colors.primary : colors.muted },
                ]}
                numberOfLines={1}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  pill: {
    flexDirection: 'row',
    borderRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 8,
    marginHorizontal: 12,
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
    gap: 2,
  },
  iconBg: {
    borderRadius: 16,
    padding: 6,
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
  },
});