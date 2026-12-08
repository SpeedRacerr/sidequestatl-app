import { Tabs } from 'expo-router/js-tabs';
import { Text } from 'react-native';

import { colors } from '@/lib/theme';

function tabIcon(emoji: string) {
  return function TabIcon({ focused }: { focused: boolean }) {
    return <Text style={{ fontSize: 21, opacity: focused ? 1 : 0.55 }}>{emoji}</Text>;
  };
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.purple600,
        tabBarInactiveTintColor: '#B4B2A9',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
        tabBarStyle: { backgroundColor: colors.surface },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Quests', tabBarIcon: tabIcon('🏠') }} />
      <Tabs.Screen name="scanner" options={{ title: 'QR Scanner', tabBarIcon: tabIcon('📷') }} />
      <Tabs.Screen name="impact" options={{ title: 'Impact', tabBarIcon: tabIcon('📊') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: tabIcon('👤') }} />
    </Tabs>
  );
}
