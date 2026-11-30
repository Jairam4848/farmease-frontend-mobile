import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { crops, type FarmTask } from "../demo-store";
import { farmColors as c } from "../theme";
import { FarmButton, FarmInput } from "./DashboardUI";
import { FarmPressable } from "./FarmMotion";

type TaskDraft = Pick<FarmTask, "title" | "crop" | "time">;

const generalActivity = "Farm activity";
const taskFields = [
  generalActivity,
  ...crops.map(({ name, field }) => `${name} · ${field}`),
];
const taskTimes = ["Morning", "Afternoon", "This week"];
const dailyTimes = taskTimes.slice(0, 2);

function TaskChoices({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        style={s.options}
      >
        {options.map((option) => {
          const selected = value === option;
          return (
            <FarmPressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => onChange(option)}
              style={[s.option, selected && s.selected]}
            >
              <Text style={[s.optionText, selected && s.selectedText]}>
                {option}
              </Text>
            </FarmPressable>
          );
        })}
      </View>
    </View>
  );
}

export function FarmTaskForm({
  initialField = generalActivity,
  specificDate = false,
  fields,
  onSave,
}: {
  initialField?: string;
  specificDate?: boolean;
  fields?: string[];
  onSave: (task: TaskDraft) => void;
}) {
  const [title, setTitle] = useState("");
  const [crop, setCrop] = useState(initialField);
  const [time, setTime] = useState(taskTimes[0]);
  const [hasError, setHasError] = useState(false);

  function saveTask() {
    const cleaned = title.trim();
    if (cleaned.length < 3) {
      setHasError(true);
      return;
    }
    onSave({ title: cleaned, crop, time });
  }

  return (
    <View style={s.form}>
      <FarmInput
        label="What needs doing?"
        placeholder="e.g. Inspect the north field"
        maxLength={80}
        autoCapitalize="sentences"
        value={title}
        onChangeText={(value) => {
          setTitle(value);
          setHasError(false);
        }}
        error={
          hasError ? "Enter a task name with at least 3 characters." : undefined
        }
      />
      <TaskChoices
        label="Field"
        options={fields ? [generalActivity, ...fields] : taskFields}
        value={crop}
        onChange={setCrop}
      />
      <TaskChoices
        label={specificDate ? "Time of day" : "When"}
        options={specificDate ? dailyTimes : taskTimes}
        value={time}
        onChange={setTime}
      />
      <FarmButton title="Save task" onPress={saveTask} />
    </View>
  );
}

const s = StyleSheet.create({
  form: { gap: 18 },
  field: { gap: 8 },
  label: { color: c.ink, fontSize: 14, fontWeight: "600" },
  options: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  option: {
    justifyContent: "center",
    minHeight: 44,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  selected: { backgroundColor: c.forest, borderColor: c.forest },
  optionText: { color: c.ink, fontSize: 14, fontWeight: "600" },
  selectedText: { color: c.white },
});
