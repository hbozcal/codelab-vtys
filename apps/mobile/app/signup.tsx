import { useState } from 'react';
import { ActivityIndicator, Linking, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/components/ui/Screen';
import { Button } from '@/components/ui/Button';
import { webPath } from '@/lib/config';
import { isFeatureEnabled } from '@/lib/feature-flags';
import { useThemeColors } from '@/hooks/useThemeColors';
import { apiErrorMessage, registerMobileProfile } from '@/lib/api';
import { setAuthSession, setLocalProfile } from '@/lib/session';

export default function SignUpScreen() {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const router = useRouter();
  const mobileSignIn = isFeatureEnabled('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const name = displayName.trim();
    if (!name) {
      setError(t('auth.displayNameRequired'));
      return;
    }
    setError(null);
    setNote(null);
    setBusy(true);
    try {
      try {
        const res = await registerMobileProfile({
          displayName: name,
          email: email.trim() || undefined,
        });
        await setAuthSession(
          {
            id: res.user.id,
            email: res.user.email,
            displayName: res.user.name,
          },
          res.sessionToken
        );
        setNote(res.demoNote ?? t('auth.signUpDemoNote'));
        router.back();
      } catch {
        await setLocalProfile(name, email.trim() || undefined);
        setNote(t('auth.signUpLocalOnly'));
        router.back();
      }
    } catch (e) {
      setError(apiErrorMessage(e, t('auth.signUpFailed')));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: colors.text }]}>{t('auth.signUpTitle')}</Text>
      <Text style={{ color: colors.muted, marginBottom: 16 }}>{t('auth.signUpIntro')}</Text>

      <Text style={{ color: colors.muted, marginBottom: 4 }}>{t('auth.displayName')}</Text>
      <TextInput
        value={displayName}
        onChangeText={setDisplayName}
        style={[styles.input, { borderColor: colors.border, color: colors.text }]}
      />
      <Text style={{ color: colors.muted, marginBottom: 4, marginTop: 8 }}>
        {t('auth.emailOptional')}
      </Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        style={[styles.input, { borderColor: colors.border, color: colors.text }]}
      />

      {note ? <Text style={{ color: colors.muted, marginTop: 8 }}>{note}</Text> : null}
      {error ? <Text style={{ color: colors.primary, marginTop: 8 }}>{error}</Text> : null}

      <View style={{ gap: 8, marginTop: 12 }}>
        <Button title={busy ? '' : t('auth.createProfile')} onPress={submit} disabled={busy} />
        {busy ? <ActivityIndicator color={colors.primary} /> : null}
        {mobileSignIn ? (
          <Button title={t('auth.signInTitle')} variant="outline" onPress={() => router.push('/signin')} />
        ) : null}
        <Button
          title={t('auth.webAuth')}
          variant="outline"
          onPress={() => Linking.openURL(webPath('/signup'))}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', marginBottom: 8 },
  input: { borderWidth: 1, borderRadius: 10, padding: 10 },
});