import { Stack, type NativeStackNavigationOptions } from "expo-router";

import { useFarmReducedMotion } from "@/features/dashboard/components/FarmMotion";
import { farmColors } from "@/features/dashboard/theme";

export default function FarmFlowLayout() {
  const reduced = useFarmReducedMotion();
  const sheetOptions: NativeStackNavigationOptions = {
    presentation: "transparentModal",
    animation: reduced ? "none" : "slide_from_bottom",
    contentStyle: { backgroundColor: "transparent" },
    gestureEnabled: false,
  };

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: reduced ? "none" : "fade_from_bottom",
        contentStyle: { backgroundColor: farmColors.paper },
      }}
    >
      <Stack.Screen name="land-edit" options={sheetOptions} />
      <Stack.Screen name="crop-add" options={sheetOptions} />
    </Stack>
  );
}
