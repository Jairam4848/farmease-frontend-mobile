import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { DashboardModal } from "@/features/dashboard/components/DashboardUI";
import {
  FarmIcon,
  type FarmIconName,
} from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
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

const views = [
  { id: "yield", label: "Yield", icon: "sprout" },
  { id: "expenses", label: "Expenses", icon: "wallet" },
  { id: "performance", label: "Crop performance", icon: "trend" },
] as const satisfies readonly {
  id: string;
  label: string;
  icon: FarmIconName;
}[];
type ReportView = (typeof views)[number]["id"];

const weight = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});
const performanceKinds = new Set(["growth", "crop-health", "crop-report"]);

function countLabel(count: number, unit: string) {
  return `${count} ${unit}${count === 1 ? "" : "s"}`;
}

function totalAmount(records: FarmRecord[]) {
  return records.reduce((sum, record) => sum + (record.amount ?? 0), 0);
}

function recordAmount({ kind, amount }: FarmRecord) {
  if (amount === undefined) return;
  if (kind === "expense") return rupees.format(amount);
  if (kind === "harvest") return `${weight.format(amount)} kg`;
}

export function ReportsScreen() {
  const { account, busy } = useOnboardingFlow();
  const [view, setView] = useState<ReportView>("yield");
  const [panel, setPanel] = useState<FarmRecord | "expense" | null>(null);
  const [feedback, setFeedback] = useState("");
  const parcels = account?.parcels ?? [];
  const crops = account?.farmCrops ?? [];
  const records = [...(account?.farmRecords ?? [])].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  const harvested = records.filter(
    ({ kind, amount }) => kind === "harvest" && typeof amount === "number",
  );
  const expenses = records.filter(
    ({ kind, amount }) => kind === "expense" && typeof amount === "number",
  );
  const observations = records.filter(({ kind }) => performanceKinds.has(kind));
  const cropSummaries = crops.map((crop) => {
    const byCrop = (record: FarmRecord) => record.cropId === crop.id;
    const cropHarvests = harvested.filter(byCrop);
    return {
      crop,
      parcel: parcels.find(({ id }) => id === crop.parcelId),
      harvest: cropHarvests.length ? totalAmount(cropHarvests) : null,
      observations: observations.filter(byCrop),
    };
  });
  const topYield = cropSummaries.reduce(
    (max, { harvest }) => Math.max(max, harvest ?? 0),
    0,
  );
  const selected = panel && typeof panel === "object" ? panel : null;
  const selectedAmount = selected ? recordAmount(selected) : undefined;

  function linkLabel({ cropId, parcelId }: FarmRecord) {
    const crop = crops.find(({ id }) => id === cropId);
    const parcel = parcels.find(
      ({ id }) => id === (parcelId ?? crop?.parcelId),
    );
    return [parcel?.name, crop?.name].filter(Boolean).join(" · ");
  }

  function recordRows(items: FarmRecord[]) {
    return items.map((record) => (
      <FarmRow
        key={record.id}
        title={record.title}
        detail={[
          formatFieldDate(record.date),
          recordAmount(record),
          linkLabel(record),
        ]
          .filter(Boolean)
          .join(" · ")}
        onPress={() => setPanel(record)}
      />
    ));
  }

  return (
    <FarmPage
      title="Records and reports"
      detail="Review the harvest, expenses and crop observations saved to your farm."
    >
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Farm reports"
        style={s.tabs}
      >
        {views.map(({ id, label, icon }) => {
          const active = id === view;
          return (
            <FarmPressable
              key={id}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              onPress={() => setView(id)}
              style={[s.tab, active && s.tabActive]}
            >
              <FarmIcon
                name={icon}
                color={active ? c.white : c.forest}
                size={16}
              />
              <Text style={[s.tabText, active && s.tabTextActive]}>
                {label}
              </Text>
            </FarmPressable>
          );
        })}
      </View>
      {view === "yield" && (
        <FarmReveal key="yield" style={ui.section}>
          <View style={s.summary}>
            <Text style={s.summaryLabel}>Total recorded harvest</Text>
            <Text style={s.summaryValue}>
              {weight.format(totalAmount(harvested))} kg
            </Text>
            <Text style={s.summaryDetail}>
              {harvested.length === 1
                ? "1 harvest entry"
                : `${harvested.length} harvest entries`}
            </Text>
          </View>
          <FarmBlock title="Harvest log">
            {harvested.length ? (
              recordRows(harvested)
            ) : (
              <>
                <Text style={ui.body}>
                  Add a harvest entry to a crop to see its weight here.
                </Text>
                <FarmAction
                  label="Open crop management"
                  onPress={() => router.navigate("/(farm)/crops")}
                />
              </>
            )}
          </FarmBlock>
        </FarmReveal>
      )}
      {view === "expenses" && (
        <FarmReveal key="expenses" style={ui.section}>
          <View style={[s.summary, s.expenseSummary]}>
            <Text style={[s.summaryLabel, s.expenseText]}>
              Total recorded expenses
            </Text>
            <Text style={[s.summaryValue, s.expenseText]}>
              {rupees.format(totalAmount(expenses))}
            </Text>
            <Text style={[s.summaryDetail, s.expenseText]}>
              {countLabel(expenses.length, "expense")}
            </Text>
          </View>
          <FarmBlock title="Expense log">
            <FarmAction
              label="Record an expense"
              onPress={() => {
                setFeedback("");
                setPanel("expense");
              }}
            />
            {!!feedback && (
              <Text accessibilityLiveRegion="polite" style={ui.small}>
                {feedback}
              </Text>
            )}
            {expenses.length ? (
              recordRows(expenses)
            ) : (
              <Text style={ui.body}>
                Record costs such as labour, seed or equipment to keep track of
                spending.
              </Text>
            )}
          </FarmBlock>
        </FarmReveal>
      )}
      {view === "performance" && (
        <FarmReveal key="performance" style={ui.section}>
          <FarmBlock title="Recorded crop performance">
            <Text style={ui.small}>
              Harvest totals are based on recorded weights. Log entries include
              growth, health and crop reports.
            </Text>
            {cropSummaries.length ? (
              cropSummaries.map(
                ({ crop, parcel, harvest, observations: cropObservations }) => (
                  <View style={s.crop} key={crop.id}>
                    <View style={s.cropTop}>
                      <View style={s.cropCopy}>
                        <Text style={ui.label}>{crop.name}</Text>
                        {parcel && <Text style={ui.small}>{parcel.name}</Text>}
                      </View>
                      <Text style={s.cropWeight}>
                        {harvest === null
                          ? "No harvest entry"
                          : `${weight.format(harvest)} kg`}
                      </Text>
                    </View>
                    {harvest !== null && topYield > 0 && (
                      <View style={s.track} accessible={false}>
                        <View
                          style={[
                            s.bar,
                            { width: `${(harvest / topYield) * 100}%` },
                          ]}
                        />
                      </View>
                    )}
                    <Text style={ui.small}>
                      {countLabel(cropObservations.length, "record")}
                      {cropObservations[0]
                        ? ` · Last recorded ${formatFieldDate(cropObservations[0].date)}`
                        : ""}
                    </Text>
                  </View>
                ),
              )
            ) : (
              <Text style={ui.body}>
                Add a crop and its field records to build a performance history.
              </Text>
            )}
          </FarmBlock>
          {observations.length > 0 && (
            <FarmBlock title="Crop records">
              {recordRows(observations)}
            </FarmBlock>
          )}
        </FarmReveal>
      )}
      <DashboardModal
        compact
        title={
          panel === "expense" ? "Record an expense" : (selected?.title ?? "")
        }
        visible={panel !== null}
        onClose={() => {
          if (!busy) setPanel(null);
        }}
      >
        {panel === "expense" && (
          <FarmRecordForm
            config={{
              kind: "expense",
              titleLabel: "Expense name",
              placeholder: "e.g. Labour for sowing",
              notesLabel: "Details (optional)",
              notesPlaceholder: "Supplier, purpose or other details",
              amount: {
                label: "Amount (₹)",
                placeholder: "0.00",
                minimum: 0.01,
              },
            }}
            onSaved={() => {
              setFeedback("Expense saved.");
              setPanel(null);
            }}
          />
        )}
        {selected && (
          <>
            <FarmRow
              title="Record date"
              detail={formatFieldDate(selected.date)}
            />
            {!!linkLabel(selected) && (
              <FarmRow title="Farm link" detail={linkLabel(selected)} />
            )}
            {selectedAmount && (
              <FarmRow
                title={
                  selected.kind === "expense" ? "Expense" : "Harvest weight"
                }
                detail={selectedAmount}
              />
            )}
            <Text style={ui.body}>
              {selected.notes || "No notes were added."}
            </Text>
          </>
        )}
      </DashboardModal>
    </FarmPage>
  );
}

const s = StyleSheet.create({
  tabs: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
  },
  tabActive: { borderColor: c.forest, backgroundColor: c.forest },
  tabText: { color: c.forest, fontSize: 13, fontWeight: "600", flexShrink: 1 },
  tabTextActive: { color: c.white },
  summary: { padding: 11, gap: 4, borderRadius: 11, backgroundColor: c.forest },
  summaryLabel: { color: c.white, fontSize: 14, fontWeight: "600" },
  summaryValue: {
    color: c.lime,
    fontSize: 22,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  summaryDetail: { color: c.white, fontSize: 13 },
  expenseSummary: { backgroundColor: c.peach },
  expenseText: { color: c.forest },
  crop: {
    padding: 9,
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
  },
  cropTop: { flexDirection: "row", gap: 8, justifyContent: "space-between" },
  cropCopy: { flex: 1, gap: 2 },
  cropWeight: {
    maxWidth: "46%",
    color: c.forest,
    fontSize: 14,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  track: {
    height: 5,
    backgroundColor: c.sage,
    borderRadius: 4,
    overflow: "hidden",
  },
  bar: { height: "100%", backgroundColor: c.forest },
});
