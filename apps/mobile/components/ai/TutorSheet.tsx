import { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { StaleDataBanner } from '@/components/ui/StaleDataBanner';
import { tutorChat } from '@/lib/api';
import { tApiError } from '@/lib/api-i18n';
import { readTutorCache, writeTutorCache } from '@/lib/offline-cache';
import { useApiHealth } from '@/hooks/useApiHealth';
import { useThemeColors } from '@/hooks/useThemeColors';
import { isFeatureEnabled } from '@/lib/feature-flags';

type Msg = { id: string; role: 'user' | 'assistant'; text: string };

type Props = {
  visible: boolean;
  onClose: () => void;
  track?: string;
  slug?: string;
  codeSnippet?: string;
};

export function TutorSheet({ visible, onClose, track, slug, codeSnippet }: Props) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const { online } = useApiHealth();
  const cacheKey = useMemo(
    () => `${track ?? 'general'}:${slug ?? 'general'}`,
    [track, slug]
  );
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [restoredOffline, setRestoredOffline] = useState(false);

  useEffect(() => {
    if (!visible) return;
    void (async () => {
      const cached = await readTutorCache(cacheKey);
      if (cached?.length) {
        setMessages(cached);
        if (online === false) setRestoredOffline(true);
      }
    })();
  }, [visible, cacheKey, online]);

  useEffect(() => {
    if (messages.length) {
      void writeTutorCache(cacheKey, messages);
    }
  }, [messages, cacheKey]);

  if (!isFeatureEnabled('aiTutor')) return null;

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    setInput('');
    setError(null);
    const userMsg: Msg = { id: `${Date.now()}-u`, role: 'user', text };
    setMessages((m) => [...m, userMsg]);
    setBusy(true);
    try {
      const { reply } = await tutorChat({
        message: text,
        track,
        slug,
        codeSnippet,
      });
      setRestoredOffline(false);
      setMessages((m) => [
        ...m,
        { id: `${Date.now()}-a`, role: 'assistant', text: reply },
      ]);
    } catch (e) {
      setError(tApiError(t, e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <KeyboardAvoidingView
        style={[styles.flex, { backgroundColor: colors.background }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>{t('aiTutor.title')}</Text>
          <Pressable onPress={onClose} accessibilityLabel={t('aiTutor.close')}>
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
        </View>
        <StaleDataBanner visible={restoredOffline && online === false} />
        {error ? (
          <ErrorBanner
            message={error}
            variant={error.includes('(') ? 'warning' : 'error'}
            onDismiss={() => setError(null)}
          />
        ) : null}
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={{ color: colors.muted, textAlign: 'center' }}>
              {t('aiTutor.hint')}
            </Text>
          }
          renderItem={({ item }) => (
            <View
              style={[
                styles.bubble,
                item.role === 'user'
                  ? { alignSelf: 'flex-end', backgroundColor: colors.primary }
                  : {
                      alignSelf: 'flex-start',
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderWidth: 1,
                    },
              ]}
            >
              <Text
                style={{ color: item.role === 'user' ? '#fff' : colors.text, lineHeight: 20 }}
              >
                {item.text}
              </Text>
            </View>
          )}
        />
        <View style={[styles.inputRow, { borderTopColor: colors.border }]}>
          <TextInput
            style={[
              styles.input,
              { color: colors.text, backgroundColor: colors.card, borderColor: colors.border },
            ]}
            placeholder={t('aiTutor.placeholder')}
            placeholderTextColor={colors.muted}
            value={input}
            onChangeText={setInput}
            multiline
          />
          <Button title={t('aiTutor.send')} onPress={send} loading={busy} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 20,
  },
  title: { fontSize: 18, fontWeight: '700' },
  list: { padding: 16, gap: 10, flexGrow: 1 },
  bubble: {
    maxWidth: '88%',
    borderRadius: 16,
    padding: 12,
    marginBottom: 8,
  },
  inputRow: {
    borderTopWidth: 1,
    padding: 12,
    gap: 8,
  },
  input: {
    minHeight: 44,
    maxHeight: 120,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
});