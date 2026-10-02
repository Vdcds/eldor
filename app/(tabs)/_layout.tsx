import { selectionFeedback } from '@/services/feedback';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tabs } from 'expo-router';
import {
  BookOpen,
  House,
  NotebookPen,
  Search,
  UserRound,
  type LucideIcon,
} from 'lucide-react-native';
import { StyleSheet } from 'react-native';
import { color, font, layout, space } from '@/theme';

const icons: Record<string, LucideIcon> = {
  home: House,
  library: BookOpen,
  search: Search,
  notes: NotebookPen,
  profile: UserRound,
};

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const safeBar = {
    height: layout.tabBarHeight + insets.bottom,
    paddingBottom: insets.bottom,
  };
  return (
    <Tabs
      screenListeners={{ tabPress: selectionFeedback }}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: color.accent.primary,
        tabBarInactiveTintColor: color.text.secondary,
        tabBarStyle: [styles.bar, safeBar],
        tabBarLabelStyle: styles.label,
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ color: iconColor, focused }) => {
          const Icon = icons[route.name] ?? House;
          return (
            <Icon
              color={iconColor}
              size={22}
              fill={
                focused && route.name === 'profile'
                  ? iconColor
                  : color.transparent
              }
              strokeWidth={focused ? 2.2 : 1.8}
            />
          );
        },
      })}
    >
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="library" options={{ title: 'Library' }} />
      <Tabs.Screen name="search" options={{ title: 'Search' }} />
      <Tabs.Screen name="notes" options={{ title: 'Saved' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: layout.tabBarHeight,
    backgroundColor: color.background.surface,
    borderTopColor: color.border.subtle,
    borderTopWidth: 1,
  },
  label: { fontFamily: font.uiSemiBold, fontSize: 11, marginTop: space[1] },
});
