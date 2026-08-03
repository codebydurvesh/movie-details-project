import { Tabs } from 'expo-router';
import { Platform, StyleSheet, Text } from 'react-native';
import { colors, fontSize } from '@/lib/theme';
import type { ComponentProps } from 'react';

const icons: Record<string, string> = {
  index: '\u25A0',
  search: '\u2315',
  favorites: '\u2665',
  genres: '\u2261',
  profile: '\u25CB',
};

function TabIcon({ icon, focused }: { icon: string; focused: boolean }) {
  return (
    <Text style={{ fontSize: 22, color: focused ? colors.accent : colors.mutedForeground }}>
      {icon}
    </Text>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        tabBarStyle: styles.bar,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarLabelStyle: styles.label,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.foreground,
        headerTitleStyle: { fontWeight: '600' as const },
        tabBarIcon: ({ focused }) => <TabIcon icon={icons[route.name] ?? '\u25CB'} focused={focused} />,
      })}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarLabel: 'Home' }} />
      <Tabs.Screen name="search" options={{ title: 'Search', tabBarLabel: 'Search', headerShown: false }} />
      <Tabs.Screen name="favorites" options={{ title: 'Favorites', tabBarLabel: 'Favorites' }} />
      <Tabs.Screen name="genres" options={{ title: 'Genres', tabBarLabel: 'Genres' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarLabel: 'Profile' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.card,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
    height: Platform.OS === 'ios' ? 88 : 60,
  },
  label: {
    fontSize: 10,
    fontWeight: '600' as const,
    marginTop: 2,
  },
});
