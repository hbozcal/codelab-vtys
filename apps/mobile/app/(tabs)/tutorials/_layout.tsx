import { Stack } from 'expo-router';

export default function TutorialsLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Tutorials' }} />
      <Stack.Screen name="[track]/index" options={{ title: 'Lessons' }} />
      <Stack.Screen name="[track]/[slug]" options={{ title: 'Lesson' }} />
    </Stack>
  );
}