import { Text } from "react-native";

import {
  FarmButton,
  SectionHeading,
} from "@/features/dashboard/components/DashboardUI";
import { RegisteredParcels } from "@/features/dashboard/components/RegisteredParcels";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";

export function FarmDetailsContent({ onOpenFarm }: { onOpenFarm: () => void }) {
  const { account } = useOnboardingFlow();
  const parcels = account?.parcels ?? [];

  return (
    <>
      <SectionHeading
        title={
          account?.personal ? `${account.personal.name}’s farm` : "Your farm"
        }
      />
      {parcels.length > 0 ? (
        <RegisteredParcels parcels={parcels} />
      ) : (
        <Text className="text-sm text-farm-muted">No registered parcels yet.</Text>
      )}
      <FarmButton title="Open My Farm" onPress={onOpenFarm} />
    </>
  );
}
