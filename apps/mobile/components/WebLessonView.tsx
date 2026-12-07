import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useThemeColors } from '@/hooks/useThemeColors';

type Props = {
  uri: string;
};

export function WebLessonView({ uri }: Props) {
  const colors = useThemeColors();
  return (
    <View style={[styles.box, { borderColor: colors.border }]}>
      <WebView
        source={{ uri }}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loader}>
            <ActivityIndicator color={colors.primary} />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    height: 420,
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});