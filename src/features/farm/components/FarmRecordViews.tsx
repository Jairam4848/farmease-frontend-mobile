import { StyleSheet, Text, View } from "react-native";

import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import { farmColors as c } from "@/features/dashboard/theme";

import { type FarmRecord } from "../farm-model";
import { FarmRow, farmFlowStyles } from "./FarmFlowUI";

const recordDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function listRecordsNewestFirst(records: readonly FarmRecord[]) {
  return [...records]
    .reverse()
    .sort((first, second) => second.date.localeCompare(first.date));
}

export function FarmChoiceList({
  label,
  choices,
  selected,
  onSelect,
  disabled,
}: {
  label: string;
  choices: readonly { id: string; label: string }[];
  selected: string;
  onSelect: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <View style={farmFlowStyles.section}>
      <Text style={farmFlowStyles.label}>{label}</Text>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        style={s.choices}
      >
        {choices.map((choice) => {
          const checked = selected === choice.id;
          return (
            <FarmPressable
              accessibilityRole="radio"
              accessibilityState={{ checked }}
              key={choice.id}
              onPress={() => onSelect(choice.id)}
              disabled={disabled}
              style={[s.choice, checked && s.selected]}
            >
              <Text style={[s.choiceLabel, checked && s.selectedLabel]}>
                {choice.label}
              </Text>
            </FarmPressable>
          );
        })}
      </View>
    </View>
  );
}

export function FarmRecordList({
  records,
  empty,
  describe,
}: {
  records: readonly FarmRecord[];
  empty: string;
  describe?: (record: FarmRecord) => string | undefined;
}) {
  if (!records.length) return <Text style={farmFlowStyles.small}>{empty}</Text>;

  return (
    <>
      {listRecordsNewestFirst(records).map((record) => {
        const date = new Date(`${record.date}T12:00:00`);
        const displayDate = Number.isFinite(date.getTime())
          ? recordDate.format(date)
          : record.date;
        const detail = [displayDate, describe?.(record), record.notes]
          .filter(Boolean)
          .join("\n");
        return <FarmRow key={record.id} title={record.title} detail={detail} />;
      })}
    </>
  );
}

const s = StyleSheet.create({
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  choice: {
    minHeight: 44,
    maxWidth: "100%",
    justifyContent: "center",
    backgroundColor: c.white,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  selected: { backgroundColor: c.sage, borderColor: c.forest },
  choiceLabel: { color: c.ink, fontSize: 14, fontWeight: "500" },
  selectedLabel: { color: c.forest, fontWeight: "600" },
});
