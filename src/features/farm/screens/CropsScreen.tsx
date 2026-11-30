import { router, useLocalSearchParams } from "expo-router";
import { Text } from "react-native";

import { useOnboardingFlow } from "@/features/onboarding/flow-context";

import {
  FarmAction,
  FarmBlock,
  FarmPage,
  FarmRow,
  farmFlowStyles as ui,
} from "../components/FarmFlowUI";
import { formatAcres, formatFieldDate } from "../field-format";

export function CropsScreen() {
  const { parcelId } = useLocalSearchParams<{ parcelId?: string }>();
  const { account } = useOnboardingFlow();
  const parcels = account?.parcels ?? [];
  const selectedParcel = parcels.find((parcel) => parcel.id === parcelId);
  const crops = (account?.farmCrops ?? []).filter(
    (crop) => !selectedParcel || crop.parcelId === selectedParcel.id,
  );

  return (
    <FarmPage title="My crops" detail={selectedParcel?.name}>
      <FarmAction
        label={parcels.length ? "Add crop" : "Add a land parcel"}
        onPress={() => {
          if (!parcels.length) router.push("/(farm)/land-edit");
          else
            router.push({
              pathname: "/(farm)/crop-add",
              params: selectedParcel ? { parcelId: selectedParcel.id } : {},
            });
        }}
      />
      <FarmBlock title="Registered crops">
        {crops.length ? (
          crops.map((crop) => {
            const parcel = parcels.find((item) => item.id === crop.parcelId);
            return (
              <FarmRow
                key={crop.id}
                title={crop.name}
                detail={`${crop.variety} · ${formatAcres(crop.acres)}\n${parcel?.name ?? "Parcel unavailable"} · Sown ${formatFieldDate(crop.sowDate)}`}
                onPress={() =>
                  router.push({
                    pathname: "/(farm)/crop/[id]",
                    params: { id: crop.id },
                  })
                }
              />
            );
          })
        ) : (
          <Text style={ui.body}>
            Add a crop to start keeping a record of its growth, fieldwork, and
            harvest.
          </Text>
        )}
      </FarmBlock>
    </FarmPage>
  );
}
