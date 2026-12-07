import { Tabs } from 'expo-router';
import { FloatingTabBar } from '@/components/navigation/FloatingTabBar';

export default function TabLayout() {
  return (
    <Tabs
      tabBar={({ state, navigateToTab }) => (
        <FloatingTabBar state={state} navigateToTab={navigateToTab} />
      )}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="tutorials" />
      <Tabs.Screen name="lab" />
      <Tabs.Screen name="certificates" />
      <Tabs.Screen name="more" />
    </Tabs>
  );
}