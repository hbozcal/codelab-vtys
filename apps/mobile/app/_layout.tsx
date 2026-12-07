import { useEffect, useState } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { I18nextProvider } from 'react-i18next';
import 'react-native-reanimated';

import { useColorScheme } from '@/components/useColorScheme';
import { CodeLab } from '@/constants/theme';
import { initI18n, i18n } from '@/i18n';
import { initObservability } from '@/lib/observability';

function stackTitle(key: string) {
  return i18n.t(key);
}

export { ErrorBoundary } from 'expo-router';

SplashScreen.preventAutoHideAsync();

const LightNav = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: CodeLab.green,
    background: CodeLab.surfaceLight,
    card: '#fff',
    text: CodeLab.slate,
    border: CodeLab.borderLight,
  },
};

const DarkNav = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: CodeLab.green,
    background: CodeLab.surfaceDark,
    card: CodeLab.cardDark,
    text: '#F1F5F9',
    border: CodeLab.borderDark,
  },
};

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [loaded, error] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    initObservability();
    initI18n().then(() => setReady(true));
  }, []);

  useEffect(() => {
    if (loaded && ready) SplashScreen.hideAsync();
  }, [loaded, ready]);

  if (!loaded || !ready) return null;

  return (
    <I18nextProvider i18n={i18n}>
      <RootNav />
    </I18nextProvider>
  );
}

function RootNav() {
  const scheme = useColorScheme();
  return (
    <ThemeProvider value={scheme === 'dark' ? DarkNav : LightNav}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="exercises" options={{ headerShown: false }} />
        <Stack.Screen name="tryit" options={{ headerShown: false }} />
        <Stack.Screen name="tutorials" options={{ headerShown: false }} />
        <Stack.Screen name="references" options={{ headerShown: false }} />
        <Stack.Screen
          name="certificates/exam/[track]"
          options={{ title: stackTitle('stack.exam') }}
        />
        <Stack.Screen
          name="certificates/verify/[code]"
          options={{ title: stackTitle('stack.verify') }}
        />
        <Stack.Screen
          name="signin"
          options={{ presentation: 'modal', title: stackTitle('stack.signIn') }}
        />
        <Stack.Screen
          name="signup"
          options={{ presentation: 'modal', title: stackTitle('stack.signUp') }}
        />
        <Stack.Screen name="spaces" options={{ title: stackTitle('stack.spaces') }} />
        <Stack.Screen name="upgrade" options={{ title: stackTitle('stack.upgrade') }} />
        <Stack.Screen name="legal/[slug]" options={{ title: stackTitle('stack.legal') }} />
        <Stack.Screen
          name="coming-soon/[slug]"
          options={{ title: stackTitle('stack.comingSoon') }}
        />
        <Stack.Screen name="+not-found" />
      </Stack>
    </ThemeProvider>
  );
}