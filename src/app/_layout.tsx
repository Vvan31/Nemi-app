import { Tabs } from "expo-router";
import { Home, Settings, Target, Users, Wallet } from "lucide-react-native";
import { useEffect } from "react";
import { AppState, AppStateStatus, Platform } from "react-native";
import { useT } from "../i18n";
import { scheduleDailyReminders } from "../services/notifications";
// import { syncTodaySteps } from "../services/health"; // <-- importa tu función actual de pasos

export default function TabLayout() {
  const { t } = useT();

  useEffect(() => {
    // 0) En Web: limpiar el #access_token de la URL después de OAuth (evita hydration mismatch)
    if (Platform.OS === "web" && typeof window !== "undefined") {
      if (window.location.hash.includes("access_token=")) {
        setTimeout(() => {
          window.history.replaceState(
            null,
            "",
            window.location.pathname + window.location.search,
          );
        }, 300);
      }
    }

    // 1) Al abrir la app: sincroniza pasos y programa recordatorios
    const refreshAndSchedule = async () => {
      try {
        // await syncTodaySteps(); // <-- tu función que actualiza stepsToday en useNemiStore
      } catch {
        // Silencioso para no bloquear la UI si el usuario aún no da permisos
      }
      await scheduleDailyReminders().catch(() => {});
    };

    refreshAndSchedule();

    // 2) Al cambiar de estado (abrir / cerrar la app)
    const subscription = AppState.addEventListener(
      "change",
      (nextState: AppStateStatus) => {
        if (nextState === "active") {
          // El usuario regresó a la app -> actualiza pasos sin tocar refresh
          refreshAndSchedule();
        } else if (nextState === "background" || nextState === "inactive") {
          // El usuario salió de la app -> guarda el conteo real para las 6pm
          scheduleDailyReminders().catch(() => {});
        }
      },
    );

    return () => {
      subscription.remove();
    };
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
        name="compartidas"
        options={{
          title: "Retos",
          tabBarIcon: ({ color, size }) => <Users size={size} color={color} />,
        }}
      />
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