import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { DashboardModal } from "@/features/dashboard/components/DashboardUI";
import { getLocalDateKey } from "@/features/dashboard/task-schedule";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";

import {
  FarmAction,
  FarmBlock,
  FarmPage,
  FarmRow,
  farmFlowStyles,
} from "../components/FarmFlowUI";
import { FarmRecordEditor } from "../components/FarmRecordEditor";
import {
  FarmChoiceList,
  FarmRecordList,
  listRecordsNewestFirst,
} from "../components/FarmRecordViews";
import {
  irrigationHistoryDetail,
  irrigationLogs,
  isIrrigationRecord,
  manualAmount,
  motorSimulation,
  type IrrigationLogPanel,
} from "./irrigation-content";

type Panel = IrrigationLogPanel | "motor" | "history";

export default function IrrigationScreen() {
  const { account, saveFarmRecord, busy } = useOnboardingFlow();
  const [parcelId, setParcelId] = useState("");
  const [cropId, setCropId] = useState("");
  const [panel, setPanel] = useState<Panel | null>(null);
  const [adding, setAdding] = useState(false);
  const [motorOn, setMotorOn] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState<string | null>(null);

  const parcels = account?.parcels ?? [];
  const parcel = parcels.find((item) => item.id === parcelId) ?? parcels[0];
  const crops = (account?.farmCrops ?? []).filter(
    (crop) => crop.parcelId === parcel?.id,
  );
  const crop = crops.find((item) => item.id === cropId) ?? crops[0];
  const records = (account?.farmRecords ?? []).filter(
    (record) =>
      record.parcelId === parcel?.id ||
      crops.some((item) => item.id === record.cropId),
  );
  const entries = records.filter(isIrrigationRecord);
  const log =
    panel && panel !== "motor" && panel !== "history"
      ? irrigationLogs[panel]
      : null;
  const latestTank = listRecordsNewestFirst(
    entries.filter((record) => record.kind === "water-tank"),
  )[0];
  const today = getLocalDateKey();
  const upcomingCount = entries.filter(
    (record) => record.kind === "irrigation-schedule" && record.date >= today,
  ).length;
  const motorLogs = entries.filter((record) => record.kind === "motor");
  const cropLogs = entries.filter(
    (record) =>
      (record.kind === "crop-water" || record.kind === "crop-irrigation") &&
      (record.cropId === crop?.id || !record.cropId),
  );

  function open(next: Panel) {
    setAdding(false);
    setError(null);
    if (next === "motor") {
      setMotorOn(
        listRecordsNewestFirst(motorLogs)[0]?.title === "Simulated motor on",
      );
    }
    setPanel(next);
  }

  function close() {
    if (busy) return;
    setPanel(null);
    setError(null);
  }

  async function saveSimulation() {
    if (busy) return;
    setError(null);
    try {
      await saveFarmRecord(motorSimulation(motorOn, parcel?.id));
      setNotice("Motor simulation saved.");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not save the simulation. Try again.",
      );
    }
  }

  return (
    <FarmPage
      title="Irrigation management"
      detail="Track systems, manual readings and watering plans by parcel."
    >
      {parcel ? (
        <>
          <FarmBlock title="Irrigation dashboard">
            {parcels.length > 1 && (
              <FarmChoiceList
                label="Parcel"
                choices={parcels.map((item) => ({
                  id: item.id,
                  label: item.name,
                }))}
                selected={parcel.id}
                onSelect={(value) => {
                  setParcelId(value);
                  setCropId("");
                }}
              />
            )}
            <FarmRow
              title={parcel.name}
              detail={`${parcel.crop} · ${parcel.acres} acres`}
            />
            {!!parcel.irrigationSource && (
              <FarmRow title="Water source" detail={parcel.irrigationSource} />
            )}
            <FarmRow
              title="Latest tank entry"
              detail={
                latestTank
                  ? [
                      latestTank.title,
                      manualAmount(latestTank),
                      latestTank.date,
                    ]
                      .filter(Boolean)
                      .join(" · ")
                  : "No manual reading"
              }
              onPress={() => open("tank")}
            />
            <FarmRow
              title="Planned watering"
              detail={`${upcomingCount} upcoming ${upcomingCount === 1 ? "entry" : "entries"}`}
              onPress={() => open("schedule")}
            />
          </FarmBlock>
          <FarmBlock title="Systems and records">
            <FarmRow
              title="Irrigation systems"
              detail="Add or review equipment records"
              onPress={() => open("systems")}
            />
            <FarmRow
              title="Soil moisture"
              detail="Review or enter manual readings"
              onPress={() => open("moisture")}
            />
            <FarmRow
              title="Crop-wise water notes"
              detail="Keep notes and amounts by crop"
              onPress={() => open("crop-water")}
            />
            <FarmRow
              title="Motor control simulation"
              detail="Practice recording an on or off state"
              onPress={() => open("motor")}
            />
            <FarmRow
              title="Irrigation history"
              detail="Review saved records for this parcel"
              onPress={() => open("history")}
            />
          </FarmBlock>
        </>
      ) : (
        <FarmBlock>
          <Text style={farmFlowStyles.body}>
            Register a parcel in My Farm to keep irrigation records.
          </Text>
        </FarmBlock>
      )}
      {!!notice && (
        <Text accessibilityLiveRegion="polite" style={farmFlowStyles.body}>
          {notice}
        </Text>
      )}

      <DashboardModal
        compact
        title={
          log?.title ??
          (panel === "motor"
            ? "Motor control simulation"
            : "Irrigation history")
        }
        visible={panel !== null}
        onClose={close}
      >
        {log && (
          <View style={farmFlowStyles.section}>
            <Text style={farmFlowStyles.body}>{log.detail}</Text>
            {panel === "crop-water" &&
              (crops.length > 1 ? (
                <FarmChoiceList
                  label="Crop"
                  choices={crops.map((item) => ({
                    id: item.id,
                    label: item.name,
                  }))}
                  selected={crop?.id ?? ""}
                  onSelect={setCropId}
                  disabled={busy}
                />
              ) : (
                <Text style={farmFlowStyles.label}>
                  {crop?.name ?? parcel?.crop}
                </Text>
              ))}
            {panel === "crop-water" && crop?.irrigationMethod && (
              <Text style={farmFlowStyles.small}>
                Registered method: {crop.irrigationMethod}
              </Text>
            )}
            <FarmBlock title="Saved entries">
              <FarmRecordList
                records={
                  panel === "crop-water"
                    ? cropLogs
                    : entries.filter(
                        (record) => record.kind === log.config.kind,
                      )
                }
                empty={log.empty}
                describe={manualAmount}
              />
            </FarmBlock>
            {adding ? (
              <FarmRecordEditor
                config={log.config}
                save={saveFarmRecord}
                busy={busy}
                parcelId={parcel?.id}
                cropId={panel === "crop-water" ? crop?.id : undefined}
                onSaved={() => {
                  setNotice("Irrigation record saved.");
                  setAdding(false);
                }}
              />
            ) : (
              <FarmAction label={log.action} onPress={() => setAdding(true)} />
            )}
            {panel === "moisture" && (
              <FarmRow
                title="Open farm agenda"
                detail="Update a scheduled moisture check"
                onPress={() => {
                  close();
                  router.navigate("/(home)/activities");
                }}
              />
            )}
          </View>
        )}

        {panel === "motor" && (
          <View style={farmFlowStyles.section}>
            <Text style={farmFlowStyles.body}>
              Record a simulated motor state for practice. Your pump stays under
              its own controls.
            </Text>
            <FarmChoiceList
              label="Simulated state"
              choices={[
                { id: "off", label: "Off" },
                { id: "on", label: "On" },
              ]}
              selected={motorOn ? "on" : "off"}
              onSelect={(value) => setMotorOn(value === "on")}
              disabled={busy}
            />
            {!!error && (
              <Text accessibilityRole="alert" style={farmFlowStyles.body}>
                {error}
              </Text>
            )}
            <FarmAction
              label={busy ? "Saving…" : "Save motor simulation"}
              onPress={saveSimulation}
              disabled={busy}
            />
            <FarmBlock title="Simulation history">
              <FarmRecordList
                records={motorLogs}
                empty="No simulations saved yet."
              />
            </FarmBlock>
          </View>
        )}

        {panel === "history" && (
          <FarmBlock>
            <FarmRecordList
              records={entries}
              empty="There are no irrigation records for this parcel yet."
              describe={irrigationHistoryDetail}
            />
          </FarmBlock>
        )}
      </DashboardModal>
    </FarmPage>
  );
}
