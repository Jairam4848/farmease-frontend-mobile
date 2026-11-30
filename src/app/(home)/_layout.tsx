import { Stack } from "expo-router";

import { useFarmReducedMotion } from "@/features/dashboard/components/FarmMotion";
import { farmColors } from "@/features/dashboard/theme";

export default function HomeDetailsLayout() {
  const reduced = useFarmReducedMotion();
  return (
    <Stack
      screenOptions={{
        animation: reduced ? "none" : "fade_from_bottom",
        contentStyle: { backgroundColor: farmColors.paper },
        headerStyle: { backgroundColor: farmColors.paper },
        headerTintColor: farmColors.forest,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="farm-details" options={{ title: "Farm details" }} />
      <Stack.Screen
        name="activities/index"
        options={{ title: "Activity calendar" }}
      />
      <Stack.Screen
        name="activities/[id]"
        options={{ title: "Activity details" }}
      />
      <Stack.Screen
        name="weather/index"
        options={{ title: "Weather forecast" }}
      />
      <Stack.Screen
        name="weather/alerts"
        options={{ title: "Weather alerts" }}
      />
      <Stack.Screen
        name="crop-protection/index"
        options={{ title: "Crop protection" }}
      />
      <Stack.Screen
        name="crop-protection/[id]"
        options={{ title: "Incident details" }}
      />
      <Stack.Screen
        name="crop-health/index"
        options={{ title: "Crop health" }}
      />
      <Stack.Screen
        name="crop-health/[id]"
        options={{ title: "Disease details" }}
      />
      <Stack.Screen name="buyers" options={{ title: "Buyer requests" }} />
      <Stack.Screen
        name="assistant"
        options={{ title: "FarmEase Assistant" }}
      />
    </Stack>
  );
}
