import { Redirect, useLocalSearchParams } from 'expo-router';

export default function TutorialsLessonDeepLink() {
  const { track, slug } = useLocalSearchParams<{ track: string; slug: string }>();
  const t = track?.trim();
  const s = slug?.trim();
  if (!t || !s) return <Redirect href="/(tabs)/tutorials" />;
  return <Redirect href={`/(tabs)/tutorials/${t}/${s}`} />;
}