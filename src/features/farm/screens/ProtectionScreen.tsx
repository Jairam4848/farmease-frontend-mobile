import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { DashboardModal } from "@/features/dashboard/components/DashboardUI";
import {
  FarmIcon,
  type FarmIconName,
} from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import { serviceRoute } from "@/features/dashboard/home-content";
import { farmColors as c } from "@/features/dashboard/theme";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";

import {
  FarmAction,
  FarmBlock,
  FarmPage,
  FarmRow,
  farmFlowStyles as ui,
} from "../components/FarmFlowUI";
import { FarmRecordForm } from "../components/FarmRecordForm";
import { type FarmRecord } from "../farm-model";
import { formatFieldDate } from "../field-format";

const sections = {
  "protection-device": {
    title: "Device inventory",
    add: "Register device",
    icon: "camera",
    description: "Keep a local inventory of field cameras and sensors.",
    titleLabel: "Device name",
    titlePlaceholder: "e.g. North gate camera",
    notesLabel: "Device details (optional)",
    notesPlaceholder: "Type, model, identifier or installation point",
    dateLabel: "Registration date",
  },
  animal: {
    title: "Animal incidents",
    add: "Log animal incident",
    icon: "shield",
    description: "Record wildlife sightings or tracks near your fields.",
    titleLabel: "Animal",
    notesLabel: "Observation (optional)",
    notesPlaceholder: "Where it was seen, evidence and time",
    dateLabel: "Observation date",
  },
  "night-monitoring": {
    title: "Night monitoring",
    add: "Add monitoring plan",
    icon: "forecast",
    description: "Save when and where to check a boundary or camera.",
    titleLabel: "Plan name",
    titlePlaceholder: "e.g. Check the north boundary camera",
    notesLabel: "Monitoring plan",
    notesPlaceholder: "Check window, location and person responsible",
    dateLabel: "Planned date",
  },
  disease: {
    title: "Disease scouting",
    add: "Add scouting observation",
    icon: "leaf",
    description: "Document visible symptoms to share with a crop adviser.",
    titleLabel: "Observed symptom",
    titlePlaceholder: "e.g. Leaf spots in the lower rows",
    notesLabel: "Scouting notes (optional)",
    notesPlaceholder: "Area affected, crop stage and when symptoms appeared",
    dateLabel: "Observation date",
  },
  pest: {
    title: "Insect and pest records",
    add: "Log pest observation",
    icon: "sprout",
    description: "Record insects, feeding signs and changes between visits.",
    titleLabel: "Observed pest or sign",
    titlePlaceholder: "e.g. Insects on new growth",
    notesLabel: "Field notes (optional)",
    notesPlaceholder: "Affected rows, approximate count or visible damage",
    dateLabel: "Observation date",
  },
  damage: {
    title: "Damage reports",
    add: "Add damage report",
    icon: "clipboard",
    description: "Record damaged rows and affected portions of a parcel.",
    titleLabel: "Damage summary",
    titlePlaceholder: "e.g. Flattened rows along the boundary",
    notesLabel: "Report details (optional)",
    notesPlaceholder: "Area affected, visible evidence and follow-up needed",
    dateLabel: "Report date",
  },
} satisfies Record<
  string,
  {
    title: string;
    add: string;
    icon: FarmIconName;
    description: string;
    titleLabel: string;
    titlePlaceholder?: string;
    notesLabel: string;
    notesPlaceholder: string;
    dateLabel: string;
  }
>;

type ProtectionKind = keyof typeof sections;
type ProtectionRecord = FarmRecord & { kind: ProtectionKind };
type Panel =
  | "history"
  | "suggestions"
  | { kind: ProtectionKind; adding?: boolean }
  | { record: ProtectionRecord; from: "history" | ProtectionKind };

const animalChoices = ["Wild pig", "Monkey", "Deer", "Elephant", "Other"].map(
  (animal) => ({ id: animal, label: animal }),
);
const animalKinds: ProtectionKind[] = ["animal", "night-monitoring", "damage"];
const cropKinds: ProtectionKind[] = ["disease", "pest"];

function isProtectionRecord(record: FarmRecord): record is ProtectionRecord {
  return Object.hasOwn(sections, record.kind);
}

function isHistoryRecord({ kind }: ProtectionRecord) {
  return kind !== "protection-device" && kind !== "night-monitoring";
}

export function ProtectionScreen() {
  const { account, busy } = useOnboardingFlow();
  const [panel, setPanel] = useState<Panel | null>(null);
  const [feedback, setFeedback] = useState("");
  const records = (account?.farmRecords ?? [])
    .filter(isProtectionRecord)
    .sort((a, b) => b.date.localeCompare(a.date));
  const history = records.filter(isHistoryRecord);
  const kind =
    panel && typeof panel === "object" && "kind" in panel ? panel.kind : null;
  const adding =
    panel && typeof panel === "object" && "adding" in panel && panel.adding;
  const selected =
    panel && typeof panel === "object" && "record" in panel ? panel : null;
  const section = kind ? sections[kind] : null;

  function linkedName(record: ProtectionRecord) {
    const parcel = account?.parcels.find(({ id }) => record.parcelId === id);
    const crop = account?.farmCrops?.find(({ id }) => record.cropId === id);
    return [parcel?.name, crop?.name].filter(Boolean).join(" · ");
  }

  function recordRows(
    items: ProtectionRecord[],
    from: "history" | ProtectionKind,
  ) {
    return items.map((record) => (
      <FarmRow
        key={record.id}
        title={record.title}
        detail={[
          formatFieldDate(record.date),
          linkedName(record),
          from === "history" && sections[record.kind].title,
        ]
          .filter(Boolean)
          .join(" · ")}
        onPress={() => setPanel({ record, from })}
      />
    ));
  }

  function categoryRow(category: ProtectionKind) {
    const item = sections[category];
    const count = records.filter(
      ({ kind: recordKind }) => recordKind === category,
    ).length;
    return (
      <FarmPressable
        key={category}
        accessibilityRole="button"
        onPress={() => setPanel({ kind: category })}
        style={s.category}
      >
        <View style={s.icon}>
          <FarmIcon name={item.icon} size={19} color={c.forest} />
        </View>
        <View style={s.copy}>
          <Text style={ui.label}>{item.title}</Text>
          <Text style={ui.small}>{item.description}</Text>
        </View>
        <Text style={s.count}>{count}</Text>
        <FarmIcon name="chevron" size={15} color={c.forest} />
      </FarmPressable>
    );
  }

  return (
    <FarmPage
      title="Crop protection"
      detail="Manage local device records and track what you observe in the field."
    >
      {!!feedback && (
        <Text accessibilityLiveRegion="polite" style={s.feedback}>
          {feedback}
        </Text>
      )}
      <FarmBlock title="Monitoring">
        {categoryRow("protection-device")}
        {animalKinds.map(categoryRow)}
      </FarmBlock>
      <FarmBlock title="Crop scouting">{cropKinds.map(categoryRow)}</FarmBlock>
      <FarmBlock title="Review">
        <FarmRow
          title="Incident history"
          detail={
            history.length === 1
              ? "1 saved field record"
              : `${history.length} saved field records`
          }
          onPress={() => setPanel("history")}
        />
        <FarmRow
          title="Protection suggestions"
          detail="Field checks and when to seek advice"
          onPress={() => setPanel("suggestions")}
        />
      </FarmBlock>
      <FarmBlock title="Sample alerts">
        <FarmRow
          title="Wildlife alert example"
          onPress={() => router.navigate("/(home)/crop-protection")}
        />
        <FarmRow
          title="Disease alert example"
          onPress={() => router.navigate("/(home)/crop-health")}
        />
      </FarmBlock>
      <DashboardModal
        compact
        title={
          selected?.record.title ??
          (panel === "history"
            ? "Incident history"
            : panel === "suggestions"
              ? "Protection suggestions"
              : adding
                ? section?.add
                : section?.title) ??
          ""
        }
        visible={panel !== null}
        onClose={() => {
          if (!busy) setPanel(adding && kind ? { kind } : null);
        }}
      >
        {section &&
          kind &&
          (adding ? (
            <FarmRecordForm
              key={kind}
              config={{
                kind,
                titleLabel: section.titleLabel,
                placeholder:
                  "titlePlaceholder" in section
                    ? section.titlePlaceholder
                    : undefined,
                titleOptions: kind === "animal" ? animalChoices : undefined,
                notesLabel: section.notesLabel,
                notesPlaceholder: section.notesPlaceholder,
                requireNotes: kind === "night-monitoring",
                dateLabel: `${section.dateLabel} (YYYY-MM-DD)`,
              }}
              linkRequired={kind !== "protection-device"}
              onSaved={() => {
                setFeedback(
                  kind === "protection-device"
                    ? "Device record saved."
                    : "Field record saved.",
                );
                setPanel({ kind });
              }}
            />
          ) : (
            <>
              <Text style={ui.body}>{section.description}</Text>
              {kind === "protection-device" && (
                <Text style={ui.small}>
                  Device names and installation details are stored locally.
                </Text>
              )}
              {kind === "night-monitoring" && (
                <Text style={ui.small}>
                  Plans are saved here for reference.
                </Text>
              )}
              <FarmAction
                label={section.add}
                onPress={() => setPanel({ kind, adding: true })}
              />
              {recordRows(
                records.filter((record) => record.kind === kind),
                kind,
              )}
              {!records.some((record) => record.kind === kind) && (
                <Text style={ui.small}>No saved records yet.</Text>
              )}
            </>
          ))}
        {panel === "history" &&
          (history.length ? (
            recordRows(history, "history")
          ) : (
            <Text style={ui.body}>
              Saved animal, scouting, pest and damage records will appear here.
            </Text>
          ))}
        {panel === "suggestions" && (
          <>
            <FarmRow
              title="After an animal sighting"
              detail="Keep your distance. Check cameras or inspect the boundary in daylight when safe."
            />
            <FarmRow
              title="During a scouting visit"
              detail="Photograph visible changes, note the affected rows, and compare them with earlier observations."
            />
            <FarmRow
              title="Before deciding on treatment"
              detail="Share the record and photos with a local crop adviser."
            />
            <FarmAction
              label="Open expert support"
              onPress={() => {
                setPanel(null);
                router.navigate(serviceRoute("Expert support"));
              }}
            />
          </>
        )}
        {selected && (
          <>
            <FarmRow
              title={sections[selected.record.kind].title}
              detail={[
                formatFieldDate(selected.record.date),
                linkedName(selected.record),
              ]
                .filter(Boolean)
                .join(" · ")}
            />
            <Text style={ui.body}>
              {selected.record.notes || "No notes were added."}
            </Text>
            <FarmAction
              label="Back to records"
              onPress={() =>
                setPanel(
                  selected.from === "history"
                    ? "history"
                    : { kind: selected.from },
                )
              }
            />
          </>
        )}
      </DashboardModal>
    </FarmPage>
  );
}

const s = StyleSheet.create({
  category: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 8,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
  },
  icon: {
    width: 33,
    height: 33,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.sage,
  },
  copy: { flex: 1, gap: 3 },
  count: {
    color: c.forest,
    fontSize: 14,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  feedback: {
    color: c.forest,
    backgroundColor: c.sage,
    padding: 9,
    borderRadius: 9,
  },
});
