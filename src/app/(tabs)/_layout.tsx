import { Tabs } from "expo-router";
import { Easing } from "react-native";

import { useFarmReducedMotion } from "@/features/dashboard/components/FarmMotion";
import { FarmTabBar } from "@/features/dashboard/components/FarmTabBar";
import { farmColors } from "@/features/dashboard/theme";

export default function TabsLayout() {
  const reduced = useFarmReducedMotion();
  return (
    <Tabs
      backBehavior="history"
      tabBar={(props) => <FarmTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: reduced ? "none" : "fade",
        transitionSpec: reduced
          ? undefined
          : {
              animation: "timing",
              config: { duration: 440, easing: Easing.inOut(Easing.cubic) },
            },
        sceneStyle: { backgroundColor: farmColors.paper },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen
        name="farm-details"
        options={{ href: null, title: "Farm details" }}
      />
      <Tabs.Screen name="farm" options={{ title: "My Farm" }} />
      <Tabs.Screen name="market" options={{ title: "Market" }} />
      <Tabs.Screen
        name="trade"
        options={{ href: null, title: "Market tools" }}
      />
      <Tabs.Screen name="services" options={{ title: "Services" }} />
      <Tabs.Screen
        name="booking"
        options={{ href: null, title: "Service bookings" }}
      />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
      <Tabs.Screen
        name="notifications"
        options={{ href: null, title: "Reminders" }}
      />
    </Tabs>
  );
}
