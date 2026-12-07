import { useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { setAuthSession } from '@/lib/session';
import { signInWithCredentials } from '@/lib/api';
import { tApiError } from '@/lib/api-i18n';
import { webPath } from '@/lib/config';
import { useThemeColors } from '@/hooks/useThemeColors';

const DEMO_EMAIL = 'demo@codelab.local';

export default function SignInScreen() {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const router = useRouter();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSignIn = async () => {
    if (!email.trim() || !password) {
      setError(t('auth.credentialsRequired'));
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const res = await signInWithCredentials(email.trim(), password);
      await setAuthSession(
        {
          id: res.user.id,
          email: res.user.email,
          displayName: res.user.name,
        },
        res.sessionToken
      );
      router.back();
    } catch (e) {
      setError(tApiError(t, e, 'auth.signInFailed'));
    } finally {
      setBusy(false);
    }
  };

  const openWeb = () => Linking.openURL(webPath('/signin'));

  return (
    <Screen scroll padBottom={24}>
      <Text style={[styles.title, { color: colors.text }]}>{t('auth.signInTitle')}</Text>
      <Text style={{ color: colors.muted, marginBottom: 16 }}>{t('auth.demoHint')}</Text>
      <Text style={{ color: colors.muted, marginBottom: 4 }}>{t('auth.email')}</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        style={[styles.input, { borderColor: colors.border, color: colors.text }]}
      />
      <Text style={{ color: colors.muted, marginBottom: 4, marginTop: 8 }}>{t('auth.password')}</Text>
      <TextInput
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={[styles.input, { borderColor: colors.border, color: colors.text }]}
      />
      {error ? <Text style={{ color: colors.primary, marginTop: 8 }}>{error}</Text> : null}
      <View style={{ gap: 8, marginTop: 12 }}>
        <Button
          title={busy ? '' : t('auth.signInTitle')}
          onPress={handleSignIn}
          disabled={busy}
        />
        {busy ? <ActivityIndicator color={colors.primary} /> : null}
        <Button title={t('auth.webAuth')} variant="outline" onPress={openWeb} />
        <Button title={t('auth.guest')} variant="ghost" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 10, padding: 10 },
});