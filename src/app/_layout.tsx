import "../../global.css";

import { Stack } from "expo-router";

import {
  FarmMotionProvider,
  useFarmReducedMotion,
} from "@/features/dashboard/components/FarmMotion";
import { farmColors } from "@/features/dashboard/theme";
import { DemoFarmProvider } from "@/features/dashboard/demo-store";
import { WildlifeNotificationBridge } from "@/features/home/wildlife-notifications";
import {
  OnboardingFlowProvider,
  useOnboardingFlow,
} from "@/features/onboarding/flow-context";

export default function RootLayout() {
  return (
    <FarmMotionProvider>
      <OnboardingFlowProvider>
        <WorkspaceShell />
      </OnboardingFlowProvider>
    </FarmMotionProvider>
  );
}

function WorkspaceShell() {
  const { account } = useOnboardingFlow();
  return (
    <DemoFarmProvider accountKey={account?.phone}>
      <RootStack />
      <WildlifeNotificationBridge />
    </DemoFarmProvider>
  );
}

function RootStack() {
  const reduced = useFarmReducedMotion();
  const { ready, account } = useOnboardingFlow();
  return (
    <Stack
      screenOptions={{
        animation: reduced ? "none" : "fade_from_bottom",
        animationDuration: 330,
        contentStyle: { backgroundColor: farmColors.paper },
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Protected guard={ready && !account}>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={ready && Boolean(account && !account.complete)}>
        <Stack.Screen name="(setup)" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={ready && Boolean(account?.complete)}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(home)" options={{ headerShown: false }} />
        <Stack.Screen name="(farm)" options={{ headerShown: false }} />
        <Stack.Screen name="settings/index" />
        <Stack.Screen name="products/index" />
        <Stack.Screen name="products/[id]" />
      </Stack.Protected>
    </Stack>
  );
}
