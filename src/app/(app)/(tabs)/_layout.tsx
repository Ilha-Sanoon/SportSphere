import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useAppTheme } from '../../../theme/useAppTheme';

export default function TabLayout() {
  const theme = useAppTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Discover',
          tabBarIcon: ({ focused, size }) => (
            <Feather
              color={focused ? theme.colors.primary : theme.colors.textSecondary}
              name="compass"
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="leagues"
        options={{
          title: 'Leagues',
          tabBarIcon: ({ focused, size }) => (
            <Feather
              color={focused ? theme.colors.primary : theme.colors.textSecondary}
              name="award"
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="favourites"
        options={{
          title: 'Favourites',
          tabBarIcon: ({ focused, size }) => (
            <Feather
              color={focused ? theme.colors.primary : theme.colors.textSecondary}
              name="heart"
              size={size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: 'Account',
          tabBarIcon: ({ focused, size }) => (
            <Feather
              color={focused ? theme.colors.primary : theme.colors.textSecondary}
              name="user"
              size={size}
            />
          ),
        }}
      />
    </Tabs>
  );
}
