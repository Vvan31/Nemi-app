import { Tabs } from "expo-router";
import { Home, Settings, Target, Wallet } from "lucide-react-native";
import { useEffect } from "react";
import { useT } from "../i18n";
import { scheduleDailyReminders } from "../services/notifications";

export default function TabLayout() {
  const { t } = useT();

  useEffect(() => {
    scheduleDailyReminders();
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#111827",
        tabBarInactiveTintColor: "#9CA3AF",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t.tabToday,
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="metas"
        options={{
          title: t.tabGoals,
          tabBarIcon: ({ color, size }) => <Target size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="finanzas"
        options={{
          title: t.tabFinance,
          tabBarIcon: ({ color, size }) => <Wallet size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="config"
        options={{
          title: t.tabConfig,
          tabBarIcon: ({ color, size }) => (
            <Settings size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
