import { Stack } from 'expo-router';

export default function LabLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Lab' }} />
      <Stack.Screen name="sql-playground" options={{ title: 'SQL' }} />
    </Stack>
  );
}