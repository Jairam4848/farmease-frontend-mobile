import { useState } from "react";

import { useOnboardingFlow } from "@/features/onboarding/flow-context";

import { type FarmRecordInput } from "../farm-model";
import { FarmRecordEditor, type RecordFormConfig } from "./FarmRecordEditor";
import { FarmChoiceList } from "./FarmRecordViews";

const noLink = "";

export function FarmRecordForm({
  config,
  linkRequired = false,
  onSaved,
}: {
  config: RecordFormConfig;
  linkRequired?: boolean;
  onSaved: () => void;
}) {
  const { account, busy, saveFarmRecord } = useOnboardingFlow();
  const parcels = account?.parcels ?? [];
  const crops = account?.farmCrops ?? [];
  const [parcelId, setParcelId] = useState(noLink);
  const [cropId, setCropId] = useState(noLink);
  const linkedCrops = parcelId
    ? crops.filter((crop) => crop.parcelId === parcelId)
    : crops;

  async function save(record: FarmRecordInput) {
    if (linkRequired && !record.parcelId && !record.cropId)
      throw new Error("Choose the affected parcel or crop.");
    await saveFarmRecord(record);
  }

  return (
    <FarmRecordEditor
      config={config}
      save={save}
      busy={busy}
      parcelId={parcelId || undefined}
      cropId={cropId || undefined}
      onSaved={onSaved}
    >
      {!!parcels.length && (
        <FarmChoiceList
          label="Parcel"
          choices={[
            {
              id: noLink,
              label: linkRequired ? "No parcel selected" : "All parcels",
            },
            ...parcels.map(({ id, name }) => ({ id, label: name })),
          ]}
          selected={parcelId}
          onSelect={(id) => {
            setParcelId(id);
            setCropId(noLink);
          }}
          disabled={busy}
        />
      )}
      {!!linkedCrops.length && (
        <FarmChoiceList
          label="Crop"
          choices={[
            { id: noLink, label: "No crop selected" },
            ...linkedCrops.map(({ id, name, parcelId: cropParcelId }) => {
              const parcel = parcels.find(({ id }) => cropParcelId === id);
              return {
                id,
                label: !parcelId && parcel ? `${name} · ${parcel.name}` : name,
              };
            }),
          ]}
          selected={cropId}
          onSelect={setCropId}
          disabled={busy}
        />
      )}
    </FarmRecordEditor>
  );
}
