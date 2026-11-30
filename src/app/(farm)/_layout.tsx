import { Stack } from "expo-router";

import { useFarmReducedMotion } from "@/features/dashboard/components/FarmMotion";
import { farmColors } from "@/features/dashboard/theme";

export default function FarmFlowLayout() {
  const reduced = useFarmReducedMotion();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: reduced ? "none" : "fade_from_bottom",
        contentStyle: { backgroundColor: farmColors.paper },
      }}
    />
  );
}
