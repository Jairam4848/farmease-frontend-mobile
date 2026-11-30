import { getLocalDateKey } from "@/features/dashboard/task-schedule";

import { type RecordFormConfig } from "../components/FarmRecordEditor";
import { type FarmRecord, type FarmRecordInput } from "../farm-model";

export const irrigationLogs = {
  systems: {
    title: "Irrigation systems",
    action: "Add irrigation system",
    empty: "No system records for this parcel.",
    detail: "Record equipment and the water source you use for this field.",
    config: {
      kind: "irrigation-system",
      titleLabel: "System name",
      placeholder: "e.g. North drip line",
      notesLabel: "Method and water source",
      requireNotes: true,
      action: "Save system",
    },
  },
  tank: {
    title: "Tank level",
    action: "Record tank level",
    empty: "No manual tank readings entered.",
    detail: "Enter a level you checked yourself.",
    config: {
      kind: "water-tank",
      titleLabel: "Tank name",
      placeholder: "e.g. Main tank",
      amount: {
        label: "Manual level (%)",
        placeholder: "e.g. 65",
        maximum: 100,
      },
      action: "Save tank record",
    },
  },
  moisture: {
    title: "Soil moisture",
    action: "Record soil moisture",
    empty: "No manual soil moisture readings entered.",
    detail:
      "Enter a reading from your own check. Include where you took the reading if you have that detail.",
    config: {
      kind: "soil-moisture",
      titleLabel: "Reading label",
      placeholder: "e.g. Near the west inlet",
      amount: {
        label: "Manual moisture reading (%)",
        placeholder: "e.g. 28",
        maximum: 100,
      },
      action: "Save moisture record",
    },
  },
  schedule: {
    title: "Irrigation schedule",
    action: "Add schedule entry",
    empty: "No irrigation scheduled for this parcel.",
    detail:
      "Save the date, planned time and duration so you can review them before watering.",
    config: {
      kind: "irrigation-schedule",
      titleLabel: "Planned watering",
      placeholder: "e.g. Water the north bed",
      dateLabel: "Planned watering date (YYYY-MM-DD)",
      notesLabel: "Planned time and duration",
      requireNotes: true,
      action: "Save schedule",
    },
  },
  "crop-water": {
    title: "Crop-wise water notes",
    action: "Add crop water note",
    empty: "No water notes for this crop yet.",
    detail:
      "Record how much water you used, what you observed, or what to check next.",
    config: {
      kind: "crop-water",
      titleLabel: "Water note title",
      placeholder: "e.g. After transplanting",
      notesLabel: "Watering observation",
      requireNotes: true,
      amount: { label: "Water used (litres, optional)", optional: true },
      action: "Save water note",
    },
  },
} as const satisfies Record<
  string,
  {
    title: string;
    action: string;
    empty: string;
    detail: string;
    config: RecordFormConfig;
  }
>;

export type IrrigationLogPanel = keyof typeof irrigationLogs;

const historyLabels: Partial<Record<FarmRecordInput["kind"], string>> = {
  "irrigation-system": "System",
  "water-tank": "Manual tank reading",
  "soil-moisture": "Manual moisture reading",
  "irrigation-schedule": "Schedule",
  "crop-water": "Water note",
  "crop-irrigation": "Crop irrigation",
  motor: "Motor simulation",
};

export function isIrrigationRecord(record: FarmRecord) {
  return Boolean(historyLabels[record.kind]);
}

export function manualAmount(record: FarmRecord) {
  if (record.amount === undefined) return undefined;
  if (record.kind === "crop-water") return `${record.amount} L`;
  if (record.kind === "water-tank" || record.kind === "soil-moisture")
    return `${record.amount}%`;
  return undefined;
}

export function irrigationHistoryDetail(record: FarmRecord) {
  return [historyLabels[record.kind], manualAmount(record)]
    .filter(Boolean)
    .join(" · ");
}

export function motorSimulation(
  on: boolean,
  parcelId?: string,
): FarmRecordInput {
  return {
    kind: "motor",
    title: on ? "Simulated motor on" : "Simulated motor off",
    date: getLocalDateKey(),
    notes: "",
    parcelId,
  };
}
