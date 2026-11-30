import { ScrollView, StyleSheet, Text } from "react-native";

import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import {
  formatTaskDate,
  type getUpcomingTaskDates,
} from "@/features/dashboard/task-schedule";
import { farmColors as c } from "@/features/dashboard/theme";

const weekday = new Intl.DateTimeFormat(undefined, { weekday: "short" });

export function ActivityDateRail({
  dates,
  selected,
  label,
  onSelect,
}: {
  dates: ReturnType<typeof getUpcomingTaskDates>;
  selected?: string;
  label: string;
  onSelect: (key: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={s.rail}
    >
      {dates.map(({ date, key }) => {
        const active = key === selected;
        return (
          <FarmPressable
            key={key}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            accessibilityLabel={formatTaskDate(key)}
            onPress={() => onSelect(key)}
            style={[s.date, active && s.selected]}
          >
            <Text style={[s.weekday, active && s.selectedText]}>
              {weekday.format(date)}
            </Text>
            <Text style={[s.day, active && s.selectedText]}>
              {date.getDate()}
            </Text>
          </FarmPressable>
        );
      })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  rail: { gap: 5, paddingHorizontal: 1, paddingVertical: 2 },
  date: {
    minWidth: 44,
    minHeight: 55,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
  },
  selected: { backgroundColor: c.forest, borderColor: c.forest },
  weekday: { color: c.muted, fontSize: 11, fontWeight: "600" },
  day: {
    color: c.ink,
    fontSize: 17,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  selectedText: { color: c.white },
});
