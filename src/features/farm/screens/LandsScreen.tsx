import { router } from "expo-router";
import { Text } from "react-native";

import { useOnboardingFlow } from "@/features/onboarding/flow-context";

import {
  FarmAction,
  FarmBlock,
  FarmPage,
  FarmRow,
  farmFlowStyles as ui,
} from "../components/FarmFlowUI";
import { formatAcres, parcelCropSummary } from "../field-format";

export function LandsScreen() {
  const { account } = useOnboardingFlow();
  const parcels = account?.parcels ?? [];
  const crops = account?.farmCrops ?? [];
  const totalAcres = parcels.reduce((sum, parcel) => sum + parcel.acres, 0);

  return (
    <FarmPage
      title="My lands"
      detail={`${parcels.length} ${parcels.length === 1 ? "parcel" : "parcels"} · ${formatAcres(totalAcres)}`}
    >
      <FarmAction
        label="Add land parcel"
        onPress={() => router.push("/(farm)/land-edit")}
      />
      <FarmBlock title="Registered parcels">
        {parcels.length ? (
          parcels.map((parcel) => (
            <FarmRow
              key={parcel.id}
              title={parcel.name}
              detail={`${parcel.location} · ${formatAcres(parcel.acres)}\n${parcelCropSummary(parcel, crops)} · ${parcel.tenure}`}
              onPress={() =>
                router.push({
                  pathname: "/(farm)/land/[id]",
                  params: { id: parcel.id },
                })
              }
            />
          ))
        ) : (
          <Text style={ui.body}>
            Add your first parcel to keep its land and crop records together.
          </Text>
        )}
      </FarmBlock>
    </FarmPage>
  );
}
