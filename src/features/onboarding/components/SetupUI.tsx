import { StatusBar } from "expo-status-bar";
import { type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  FarmIcon,
  type FarmIconName,
} from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { farmColors as c, farmSerif } from "@/features/dashboard/theme";

const stages = ["Welcome", "Profile", "Parcels", "Location"] as const;
type SetupStep = 1 | 2 | 3 | 4;

export function SetupPage({
  step,
  title,
  description,
  onBack,
  busy,
  beforeTitle,
  children,
}: {
  step: SetupStep;
  title: string;
  description: string;
  onBack?: () => void;
  busy?: boolean;
  beforeTitle?: ReactNode;
  children: ReactNode;
}) {
  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={s.page}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={s.toolbar}>
            {onBack ? (
              <FarmPressable
                accessibilityRole="button"
                accessibilityLabel="Go back"
                disabled={busy}
                onPress={onBack}
                style={[s.back, busy && s.disabled]}
              >
                <FarmIcon name="back" size={20} color={c.forest} />
              </FarmPressable>
            ) : (
              <View style={s.brandIcon}>
                <FarmIcon name="sprout" size={22} color={c.forest} />
              </View>
            )}
            <Text style={s.brand}>FarmEase</Text>
            <Text style={s.stepCount} accessible={false}>
              Step {step} of {stages.length}
            </Text>
          </View>

          <View
            style={s.progress}
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel={`Step ${step} of ${stages.length}, ${stages[step - 1]}`}
          >
            {stages.map((stage, index) => (
              <View
                key={stage}
                style={[
                  s.segment,
                  index < step - 1 && s.segmentDone,
                  index === step - 1 && s.segmentActive,
                ]}
              />
            ))}
          </View>

          <FarmReveal style={s.heading}>
            {beforeTitle}
            <Text accessibilityRole="header" style={s.title}>
              {title}
            </Text>
            <Text style={setupStyles.body}>{description}</Text>
          </FarmReveal>

          <FarmReveal delay={60} style={s.content}>
            {children}
          </FarmReveal>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function SetupAction({
  label,
  onPress,
  icon = "forward",
  secondary = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  icon?: FarmIconName;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <FarmPressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[s.action, secondary && s.actionSecondary, disabled && s.disabled]}
    >
      <Text style={[s.actionLabel, secondary && s.actionLabelSecondary]}>
        {label}
      </Text>
      <FarmIcon name={icon} size={19} color={secondary ? c.forest : c.lime} />
    </FarmPressable>
  );
}

export function SetupChoices<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string;
  options: readonly T[];
  value: T | string;
  onChange: (value: T) => void;
  disabled?: boolean;
}) {
  return (
    <View style={s.choices}>
      <Text style={s.choiceLabel}>{label}</Text>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        style={s.choiceRow}
      >
        {options.map((option) => {
          const selected = value === option;
          return (
            <FarmPressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              disabled={disabled}
              onPress={() => onChange(option)}
              style={[
                s.choice,
                selected && s.choiceSelected,
                disabled && s.disabled,
              ]}
            >
              <Text style={[s.option, selected && s.optionSelected]}>
                {option}
              </Text>
            </FarmPressable>
          );
        })}
      </View>
    </View>
  );
}

export function SetupError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <FarmReveal>
      <Text
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={s.error}
      >
        {message}
      </Text>
    </FarmReveal>
  );
}

export const setupStyles = StyleSheet.create({
  body: { color: c.muted, fontSize: 15, lineHeight: 23 },
  small: { color: c.muted, fontSize: 13, lineHeight: 19 },
  surface: {
    backgroundColor: c.white,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 18,
    padding: 15,
    gap: 14,
  },
  actions: { gap: 9 },
});

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: c.paper },
  flex: { flex: 1 },
  page: {
    width: "100%",
    maxWidth: 540,
    alignSelf: "center",
    paddingHorizontal: 19,
    paddingTop: 15,
    paddingBottom: 28,
    gap: 17,
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    minHeight: 44,
  },
  brandIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: c.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  back: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: c.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: c.line,
  },
  brand: {
    color: c.forest,
    fontWeight: "800",
    fontSize: 19,
    letterSpacing: -0.5,
    flex: 1,
  },
  stepCount: {
    color: c.muted,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "right",
    flexShrink: 1,
  },
  progress: { flexDirection: "row", gap: 5 },
  segment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: c.line },
  segmentDone: { backgroundColor: "#91A56C" },
  segmentActive: { backgroundColor: c.forest },
  heading: { gap: 6 },
  title: {
    color: c.forest,
    fontFamily: farmSerif,
    fontSize: 35,
    lineHeight: 41,
    letterSpacing: -1,
  },
  content: { gap: 15 },
  action: {
    minHeight: 50,
    backgroundColor: c.forest,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: c.forest,
  },
  actionSecondary: { backgroundColor: c.white, borderColor: c.line },
  actionLabel: {
    flexShrink: 1,
    color: c.white,
    fontSize: 15,
    fontWeight: "700",
  },
  actionLabelSecondary: { color: c.forest },
  disabled: { opacity: 0.52 },
  choices: { gap: 7 },
  choiceLabel: { color: c.ink, fontSize: 14, fontWeight: "600" },
  choiceRow: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  choice: {
    backgroundColor: c.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: c.line,
    minHeight: 44,
    maxWidth: "100%",
    paddingHorizontal: 11,
    paddingVertical: 7,
    justifyContent: "center",
  },
  choiceSelected: { backgroundColor: c.lime, borderColor: "#9DAF59" },
  option: { color: c.ink, fontSize: 14, fontWeight: "500" },
  optionSelected: { color: c.forest, fontWeight: "700" },
  error: {
    color: c.error,
    backgroundColor: "#F9E6DC",
    fontSize: 14,
    lineHeight: 20,
    borderRadius: 10,
    padding: 10,
  },
});
