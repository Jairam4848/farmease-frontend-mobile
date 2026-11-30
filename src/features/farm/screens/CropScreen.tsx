import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";

import { DashboardModal } from "@/features/dashboard/components/DashboardUI";
import { FarmReveal } from "@/features/dashboard/components/FarmMotion";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";
import { type LandParcel } from "@/features/onboarding/flow-model";

import {
  FarmAction,
  FarmBlock,
  FarmPage,
  FarmRow,
  farmFlowStyles as ui,
} from "../components/FarmFlowUI";
import { FarmRecordEditor } from "../components/FarmRecordEditor";
import { FarmChoiceList, FarmRecordList } from "../components/FarmRecordViews";
import { cropRecordAreas } from "../crop-record-content";
import {
  type FarmCrop,
  type FarmRecord,
  type FarmRecordInput,
} from "../farm-model";
import { formatAcres, formatFieldDate } from "../field-format";

const cropSections = [
  { id: "overview", label: "Overview" },
  ...cropRecordAreas.map(({ id, label }) => ({ id, label })),
];
const quantityFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

export function CropScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { account, busy, saveFarmRecord } = useOnboardingFlow();
  const crop = account?.farmCrops?.find((item) => item.id === id);
  if (!crop) {
    return (
      <FarmPage title="Crop unavailable">
        <FarmAction
          label="Open My Crops"
          onPress={() => router.dismissTo("/(farm)/crops")}
        />
      </FarmPage>
    );
  }

  return (
    <CropDetail
      key={crop.id}
      crop={crop}
      parcel={account?.parcels.find((item) => item.id === crop.parcelId)}
      records={(account?.farmRecords ?? [])
        .filter((record) => record.cropId === crop.id)
        .reverse()}
      save={saveFarmRecord}
      busy={busy}
    />
  );
}

function CropDetail({
  crop,
  parcel,
  records,
  save,
  busy,
}: {
  crop: FarmCrop;
  parcel?: LandParcel;
  records: FarmRecord[];
  save: (input: FarmRecordInput) => Promise<void>;
  busy: boolean;
}) {
  const [section, setSection] = useState("overview");
  const [editing, setEditing] = useState(false);
  const area = cropRecordAreas.find((candidate) => candidate.id === section);
  const recordsInArea = area
    ? records.filter((record) => record.kind === area.id)
    : [];
  const harvestTotal = records.reduce(
    (sum, record) =>
      record.kind === "harvest" ? sum + (record.amount ?? 0) : sum,
    0,
  );
  const activityCount = records.filter(
    (record) => record.kind !== "crop-report",
  ).length;
  const harvestAmount = `${quantityFormatter.format(harvestTotal)} kg`;

  function saveRecord(input: FarmRecordInput) {
    if (input.kind !== "crop-report") return save(input);
    const summary = `Saved activity entries: ${activityCount}. Total recorded harvest: ${harvestAmount}.`;
    return save({
      ...input,
      notes: [summary, input.notes].filter(Boolean).join("\n\n"),
    });
  }

  return (
    <FarmPage
      title={crop.name}
      detail={`${crop.variety} · ${formatAcres(crop.acres)}`}
    >
      <FarmBlock>
        <FarmChoiceList
          label="Crop records"
          choices={cropSections}
          selected={section}
          onSelect={setSection}
        />
      </FarmBlock>
      {!area ? (
        <FarmReveal key="overview">
          <FarmBlock title="Crop overview">
            <FarmRow title="Variety" detail={crop.variety} />
            <FarmRow
              title="Land parcel"
              detail={parcel?.name ?? "Parcel unavailable"}
              onPress={
                parcel
                  ? () =>
                      router.push({
                        pathname: "/(farm)/land/[id]",
                        params: { id: parcel.id },
                      })
                  : undefined
              }
            />
            <FarmRow
              title="Cultivation area"
              detail={formatAcres(crop.acres)}
            />
            <FarmRow
              title="Sowing date"
              detail={formatFieldDate(crop.sowDate)}
            />
            <FarmRow
              title="Expected harvest"
              detail={formatFieldDate(crop.harvestDate)}
            />
            <FarmRow title="Irrigation method" detail={crop.irrigationMethod} />
            <FarmRow
              title="Seed information"
              detail={crop.seedInfo || "Not recorded"}
            />
          </FarmBlock>
        </FarmReveal>
      ) : (
        <FarmReveal key={area.id} style={ui.section} animateLayout>
          {area.id === "crop-report" && (
            <FarmBlock title="Current summary">
              <FarmRow
                title="Activity entries"
                detail={String(activityCount)}
              />
              <FarmRow title="Recorded harvest" detail={harvestAmount} />
            </FarmBlock>
          )}
          <FarmBlock title={area.label}>
            {area.id === "crop-health" && (
              <Text style={ui.small}>
                Use this log for your own field observations.
              </Text>
            )}
            <FarmRecordList
              records={recordsInArea}
              empty="No entries saved yet."
              describe={
                area.id === "harvest"
                  ? ({ amount }) =>
                      amount === undefined
                        ? undefined
                        : `${quantityFormatter.format(amount)} kg`
                  : undefined
              }
            />
            <FarmAction label={area.action} onPress={() => setEditing(true)} />
          </FarmBlock>
        </FarmReveal>
      )}
      <DashboardModal
        compact
        title={area?.action ?? ""}
        visible={editing && !!area}
        onClose={() => setEditing(false)}
      >
        {editing && area && (
          <FarmRecordEditor
            key={area.id}
            config={area.config}
            save={saveRecord}
            busy={busy}
            parcelId={crop.parcelId}
            cropId={crop.id}
            onSaved={() => setEditing(false)}
          />
        )}
      </DashboardModal>
    </FarmPage>
  );
}
