import { Stack } from "expo-router";

import { useFarmReducedMotion } from "@/features/dashboard/components/FarmMotion";
import { farmColors } from "@/features/dashboard/theme";

export default function AuthLayout() {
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
      <Stack.Screen name="access" />
      <Stack.Screen name="login" options={{ animation: "none" }} />
      <Stack.Screen name="register" options={{ animation: "none" }} />
      <Stack.Screen name="intro" />
      <Stack.Screen name="otp" />
      <Stack.Screen name="forgot-password" />
    </Stack>
  );
}
