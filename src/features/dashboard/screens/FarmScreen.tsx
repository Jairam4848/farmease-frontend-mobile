import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  FarmActivities,
  FarmLedger,
  FarmManagement,
} from "@/features/farm/components/FarmDashboard";
import { FarmPage } from "@/features/farm/components/FarmFlowUI";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";

import { useDemoFarm } from "../demo-store";

const areaFormat = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export function FarmScreen() {
  const { account } = useOnboardingFlow();
  const { tasks } = useDemoFarm();
  const { width, fontScale } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  const available = width - left - right - 24;
  const parcels = account?.parcels ?? [];
  const crops = account?.farmCrops ?? [];
  const pending = tasks.filter((task) => !task.done).length;
  const metrics = [
    { label: "Lands", value: parcels.length },
    {
      label: "Acres",
      value: areaFormat.format(
        parcels.reduce((sum, parcel) => sum + parcel.acres, 0),
      ),
    },
    { label: "Crop records", value: crops.length },
  ];

  return (
    <FarmPage tab>
      <FarmLedger
        location={parcels[0]?.location}
        metrics={metrics}
        showPhoto={available >= 315 && fontScale <= 1.35}
      />
      <FarmManagement singleColumn={available < 310 || fontScale > 1.25} />
      <FarmActivities pending={pending} />
    </FarmPage>
  );
}
