import { Stack } from 'expo-router';

/** Shallow routes for `codelab://tutorials/...` deep links (redirect into tabs). */
export default function TutorialsDeepLinkLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}