import { router, useLocalSearchParams } from "expo-router";

import { useOnboardingFlow } from "@/features/onboarding/flow-context";

import {
  FarmAction,
  FarmBlock,
  FarmPage,
  FarmRow,
} from "../components/FarmFlowUI";
import { FarmRecordList } from "../components/FarmRecordViews";
import { formatAcres } from "../field-format";

export function LandScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { account } = useOnboardingFlow();
  const parcel = account?.parcels.find((item) => item.id === id);
  if (!parcel) {
    return (
      <FarmPage title="Land parcel unavailable">
        <FarmAction
          label="Open My Lands"
          onPress={() => router.dismissTo("/(farm)/lands")}
        />
      </FarmPage>
    );
  }

  const crops = (account?.farmCrops ?? []).filter(
    (crop) => crop.parcelId === parcel.id,
  );
  const history = (account?.farmRecords ?? [])
    .filter(
      (record) =>
        record.kind === "land-history" && record.parcelId === parcel.id,
    )
    .reverse();

  return (
    <FarmPage
      title={parcel.name}
      detail={`${parcel.location} · ${formatAcres(parcel.acres)}`}
    >
      <FarmAction
        label="Edit land details"
        onPress={() =>
          router.push({
            pathname: "/(farm)/land-edit",
            params: { id: parcel.id },
          })
        }
      />
      <FarmBlock title="Land details">
        <FarmRow title="Location" detail={parcel.location} />
        <FarmRow title="Area" detail={formatAcres(parcel.acres)} />
        <FarmRow title="Soil type" detail={parcel.soilType || "Not recorded"} />
        <FarmRow
          title="Irrigation source"
          detail={parcel.irrigationSource || "Not recorded"}
        />
        <FarmRow title="Land tenure" detail={parcel.tenure} />
      </FarmBlock>
      <FarmBlock title="Current crops">
        {crops.length ? (
          crops.map((crop) => (
            <FarmRow
              key={crop.id}
              title={crop.name}
              detail={`${crop.variety} · ${formatAcres(crop.acres)}`}
              onPress={() =>
                router.push({
                  pathname: "/(farm)/crop/[id]",
                  params: { id: crop.id },
                })
              }
            />
          ))
        ) : (
          <FarmRow
            title={parcel.crop}
            detail="Recorded when the parcel was registered"
          />
        )}
        <FarmRow
          title="Add a crop to this parcel"
          onPress={() =>
            router.push({
              pathname: "/(farm)/crop-add",
              params: { parcelId: parcel.id },
            })
          }
        />
      </FarmBlock>
      <FarmBlock title="Land history">
        <FarmRecordList
          records={history}
          empty="Changes to this parcel will appear here as you save them."
        />
      </FarmBlock>
    </FarmPage>
  );
}
