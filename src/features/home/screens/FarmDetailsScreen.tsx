import { router } from "expo-router";

import {
  FarmButton,
  SectionHeading,
} from "@/features/dashboard/components/DashboardUI";
import { RegisteredParcels } from "@/features/dashboard/components/RegisteredParcels";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";
import { HomeDestination } from "../components/HomeDestination";

export function FarmDetailsScreen() {
  const { account } = useOnboardingFlow();
  return (
    <HomeDestination>
      <SectionHeading
        title={
          account?.personal ? `${account.personal.name}’s farm` : "Your farm"
        }
      />
      <RegisteredParcels parcels={account?.parcels ?? []} />
      <FarmButton
        title="Open My Farm"
        onPress={() => router.navigate("/(tabs)/farm")}
      />
    </HomeDestination>
  );
}
