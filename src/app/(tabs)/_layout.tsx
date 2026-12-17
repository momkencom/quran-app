import { Tabs } from "expo-router";
import { colors } from "@/theme/tokens";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          height: 66,
          paddingTop: 8,
          paddingBottom: 8,
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "الرئيسية", tabBarLabel: "الرئيسية" }} />
      <Tabs.Screen name="surahs" options={{ title: "السور", tabBarLabel: "السور" }} />
      <Tabs.Screen name="bookmarks" options={{ title: "العلامات", tabBarLabel: "العلامات" }} />
      <Tabs.Screen name="settings" options={{ title: "الإعدادات", tabBarLabel: "الإعدادات" }} />
    </Tabs>
  );
}