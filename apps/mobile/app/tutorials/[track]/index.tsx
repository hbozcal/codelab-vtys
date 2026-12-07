import { Redirect, useLocalSearchParams } from 'expo-router';

export default function TutorialsTrackDeepLink() {
  const { track } = useLocalSearchParams<{ track: string }>();
  const id = track?.trim();
  if (!id) return <Redirect href="/(tabs)/tutorials" />;
  return <Redirect href={`/(tabs)/tutorials/${id}`} />;
}