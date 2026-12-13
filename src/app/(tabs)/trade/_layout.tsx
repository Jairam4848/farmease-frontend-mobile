import { Stack } from "expo-router";

import { useFarmReducedMotion } from "@/features/dashboard/components/FarmMotion";
import { farmColors } from "@/features/dashboard/theme";
import { MarketTradeProvider } from "@/features/market/trade/trade-store";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";

export default function MarketTradeLayout() {
  const { account } = useOnboardingFlow();
  const reduced = useFarmReducedMotion();

  return (
    <MarketTradeProvider accountKey={account?.phone}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: reduced ? "none" : "fade",
          contentStyle: { backgroundColor: farmColors.paper },
        }}
      />
    </MarketTradeProvider>
  );
}
