import { Stack } from "expo-router";

import { useFarmReducedMotion } from "@/features/dashboard/components/FarmMotion";
import { farmColors } from "@/features/dashboard/theme";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";
import { ServiceBookingProvider } from "@/features/services/booking/booking-store";

export default function BookingLayout() {
  const { account } = useOnboardingFlow();
  const reduced = useFarmReducedMotion();

  return (
    <ServiceBookingProvider accountKey={account?.phone}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: reduced ? "none" : "fade",
          contentStyle: { backgroundColor: farmColors.paper },
        }}
      />
    </ServiceBookingProvider>
  );
}
