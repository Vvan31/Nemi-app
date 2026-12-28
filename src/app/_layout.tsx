// import {
//   CalendarCheck,
//   Settings,
//   Target,
//   Wallet,
// } from "lucide-react-native";
// import { useState } from "react";
// import { View, useWindowDimensions } from "react-native";
// import { TabBar, TabView } from "react-native-tab-view";
// import { useT } from "../i18n";

// // Import your existing tab screen components
// import ConfigScreen from "./config";
// import FinanzasScreen from "./finanzas";
// import HoyScreen from "./index";
// import MetasScreen from "./metas";

// const renderScene = ({ route }: { route: { key: string } }) => {
//   switch (route.key) {
//     case "index":
//       return <HoyScreen />;
//     case "metas":
//       return <MetasScreen />;
//     case "finanzas":
//       return <FinanzasScreen />;
//     case "config":
//       return <ConfigScreen />;
//     default:
//       return null;
//   }
// };

// export default function TabLayout() {
//   const layout = useWindowDimensions();
//   const { t } = useT();
//   const [index, setIndex] = useState(0);

//   const routes = [
//     { key: "index", title: t.tabToday || "Hoy" },
//     { key: "metas", title: t.tabGoals || "Metas" },
//     { key: "finanzas", title: t.tabFinance || "Finanzas" },
//     { key: "config", title: t.tabConfig || "Config" },
//   ];

//   return (
//     <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
//       <TabView
//         navigationState={{ index, routes }}
//         renderScene={renderScene}
//         onIndexChange={setIndex}
//         initialLayout={{ width: layout.width }}
//         tabBarPosition="bottom"
//         swipeEnabled
//         renderTabBar={(props) => (
//           <TabBar
//             {...props}
//             activeColor="#111827"
//             inactiveColor="#9CA3AF"
//             indicatorStyle={{
//               top: 0,
//               backgroundColor: "#111827",
//               height: 2,
//             }}
//             style={{
//               backgroundColor: "#FFFFFF",
//               borderTopWidth: 1,
//               borderTopColor: "#E5E7EB",
//               paddingBottom: 6,
//               elevation: 0,
//             }}
//             options={{
//               index: {
//                 icon: ({ color }) => <CalendarCheck size={20} color={color} />,
//               },
//               metas: {
//                 icon: ({ color }) => <Target size={20} color={color} />,
//               },
//               finanzas: {
//                 icon: ({ color }) => <Wallet size={20} color={color} />,
//               },
//               config: {
//                 icon: ({ color }) => <Settings size={20} color={color} />,
//               },
//             }}
//           />
//         )}
//       />
//     </View>
//   );
// }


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

