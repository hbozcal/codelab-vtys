import { Stack } from 'expo-router';

export default function ReferencesLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'References' }} />
      <Stack.Screen name="sql/index" options={{ title: 'SQL' }} />
      <Stack.Screen name="sql/[id]" options={{ title: 'Function' }} />
    </Stack>
  );
}