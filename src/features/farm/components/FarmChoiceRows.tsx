import { StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import { farmColors as c } from "@/features/dashboard/theme";

export function FarmChoiceRows({
  label,
  options,
  value,
  disabled,
  onChange,
}: {
  label: string;
  options: { id: string; label: string; detail?: string }[];
  value: string;
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={s.group}
    >
      {options.map((item) => {
        const selected = value === item.id;
        return (
          <FarmPressable
            key={item.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected, disabled }}
            disabled={disabled}
            onPress={() => onChange(item.id)}
            style={[s.row, selected && s.selected]}
          >
            <View style={s.copy}>
              <Text style={s.label}>{item.label}</Text>
              {item.detail ? <Text style={s.detail}>{item.detail}</Text> : null}
            </View>
            {selected && <FarmIcon name="check" size={17} color={c.forest} />}
          </FarmPressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  group: { gap: 6 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 44,
    gap: 8,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 9,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  selected: { backgroundColor: c.sage, borderColor: c.forest },
  copy: { flex: 1, gap: 2 },
  label: { color: c.ink, fontSize: 14, fontWeight: "600" },
  detail: { color: c.muted, fontSize: 13, lineHeight: 18 },
});
