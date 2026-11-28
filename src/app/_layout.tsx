import "../../global.css";

import { Stack } from "expo-router";

import {
  FarmMotionProvider,
  useFarmReducedMotion,
} from "@/features/dashboard/components/FarmMotion";
import { farmColors } from "@/features/dashboard/theme";

export default function RootLayout() {
  return (
    <FarmMotionProvider>
      <RootStack />
    </FarmMotionProvider>
  );
}

function RootStack() {
  const reduced = useFarmReducedMotion();
  return (
    <Stack
      screenOptions={{
        animation: reduced ? "none" : "fade_from_bottom",
        animationDuration: 330,
        contentStyle: { backgroundColor: farmColors.paper },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen
        name="(tabs)"
        options={{ headerShown: false, animation: reduced ? "none" : "fade" }}
      />
      <Stack.Screen
        name="(auth)"
        options={{ headerShown: false, animation: reduced ? "none" : "fade" }}
      />
    </Stack>
  );
}
