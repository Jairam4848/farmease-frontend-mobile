import { type RecordFormConfig } from "./components/FarmRecordEditor";

export const cropRecordAreas = [
  {
    id: "growth",
    label: "Growth",
    action: "Log growth",
    config: {
      kind: "growth",
      titleLabel: "Growth stage",
      placeholder: "e.g. Tasseling",
      notesLabel: "Observed changes or measurements (optional)",
    },
  },
  {
    id: "crop-health",
    label: "Health",
    action: "Log health observation",
    config: {
      kind: "crop-health",
      titleLabel: "Observation",
      placeholder: "e.g. Leaves yellowing in one row",
      notesLabel: "What you observed and any follow-up (optional)",
    },
  },
  {
    id: "fertilizer",
    label: "Fertilizer",
    action: "Log fertilizer application",
    config: {
      kind: "fertilizer",
      titleLabel: "Fertilizer applied",
      placeholder: "Enter the name from your own records",
      notesLabel: "Amount used and application notes (optional)",
    },
  },
  {
    id: "pesticide",
    label: "Pesticide",
    action: "Log pesticide application",
    config: {
      kind: "pesticide",
      titleLabel: "Pesticide applied",
      placeholder: "Enter the name from your own records",
      notesLabel: "Amount used and application notes (optional)",
    },
  },
  {
    id: "crop-irrigation",
    label: "Irrigation",
    action: "Log irrigation",
    config: {
      kind: "crop-irrigation",
      titleLabel: "Irrigation method or event",
      placeholder: "e.g. Drip watering",
      notesLabel: "Watering time or field notes (optional)",
    },
  },
  {
    id: "labour",
    label: "Labour",
    action: "Log labour",
    config: {
      kind: "labour",
      titleLabel: "Work completed",
      placeholder: "e.g. Hand weeding",
      notesLabel: "Crew size, hours or field notes (optional)",
    },
  },
  {
    id: "harvest",
    label: "Harvest",
    action: "Log harvest",
    config: {
      kind: "harvest",
      titleLabel: "Harvest lot",
      placeholder: "e.g. First picking",
      amount: { label: "Harvest quantity in kg", placeholder: "e.g. 120" },
      notesLabel: "Quality or storage notes (optional)",
    },
  },
  {
    id: "crop-report",
    label: "Reports",
    action: "Save a report",
    config: {
      kind: "crop-report",
      titleLabel: "Report name",
      placeholder: "e.g. Season summary",
      notesLabel: "Additional report notes (optional)",
      action: "Save report",
    },
  },
] satisfies {
  id: RecordFormConfig["kind"];
  label: string;
  action: string;
  config: RecordFormConfig;
}[];
