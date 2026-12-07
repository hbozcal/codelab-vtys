import { Stack } from 'expo-router';

export default function TryItLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Try it' }} />
      <Stack.Screen name="[id]" options={{ title: 'Snippet' }} />
    </Stack>
  );
}