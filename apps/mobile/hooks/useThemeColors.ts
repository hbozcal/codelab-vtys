import { useColorScheme } from '@/components/useColorScheme';
import { CodeLab } from '@/constants/theme';

export function useThemeColors() {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';
  return {
    dark,
    primary: CodeLab.green,
    background: dark ? CodeLab.surfaceDark : CodeLab.surfaceLight,
    card: dark ? CodeLab.cardDark : CodeLab.cardLight,
    text: dark ? '#F1F5F9' : CodeLab.slate,
    muted: dark ? '#94A3B8' : CodeLab.slateMuted,
    border: dark ? CodeLab.borderDark : CodeLab.borderLight,
    primaryMuted: CodeLab.greenMuted,
  };
}