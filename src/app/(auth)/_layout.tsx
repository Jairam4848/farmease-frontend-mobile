import { Stack } from "expo-router";

import { useFarmReducedMotion } from "@/features/dashboard/components/FarmMotion";

export default function AuthLayout() {
  const reduced = useFarmReducedMotion();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: reduced ? "none" : "fade",
        animationDuration: 330,
        contentStyle: { backgroundColor: "#081C17" },
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
      <Stack.Screen name="forgot-password" />
    </Stack>
  );
}
