import { Stack } from "expo-router";

import { useFarmReducedMotion } from "@/features/dashboard/components/FarmMotion";
import { farmColors } from "@/features/dashboard/theme";

export default function SetupLayout() {
  const reduced = useFarmReducedMotion();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: reduced ? "none" : "fade",
        animationDuration: 330,
        contentStyle: { backgroundColor: farmColors.paper },
      }}
    >
      <Stack.Screen name="welcome" />
      <Stack.Screen name="personal" />
      <Stack.Screen name="farms" />
      <Stack.Screen name="land" />
      <Stack.Screen name="location" />
    </Stack>
  );
}
