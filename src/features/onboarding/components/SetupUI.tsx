import { StatusBar } from "expo-status-bar";
import { type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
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

export const setupClasses = {
  body: "text-[13px] leading-[19px] text-[#475C51]",
  small: "text-[12px] leading-[17px] text-[#475C51]",
  surface: "gap-3 rounded-[16px] border border-[#DDE2D3] bg-[#FFFCF2] p-3",
  actions: "gap-2",
};

export function SetupFrame({
  onBack,
  busy,
  headerAction,
  children,
}: {
  onBack?: () => void;
  busy?: boolean;
  headerAction?: ReactNode;
  children: ReactNode;
}) {
  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={s.page}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View className="min-h-[44px] flex-row items-center gap-2">
            {onBack ? (
              <FarmPressable
                accessibilityRole="button"
                accessibilityLabel="Go back"
                accessibilityState={{ disabled: busy }}
                disabled={busy}
                onPress={onBack}
                className="h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[13px] bg-[#E8EEDC] active:opacity-70 disabled:opacity-50"
              >
                <FarmIcon name="back" size={18} color="#183D31" />
              </FarmPressable>
            ) : (
              <View className="h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[11px] rounded-tr-[4px] bg-[#DDEAA9]">
                <FarmIcon name="sprout" size={18} color="#183D31" />
              </View>
            )}
            <Text className="min-w-0 flex-1 text-[17px] font-bold tracking-[-0.4px] text-[#183D31]">
              FarmEase
            </Text>
            {headerAction}
          </View>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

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
  const { fontScale, width } = useWindowDimensions();
  const compactProgress = fontScale > 1.3 || width < 320;
  const currentStage = stages[step - 1];

  return (
    <SetupFrame
      onBack={onBack}
      busy={busy}
      headerAction={
        <Text
          accessible={false}
          className="max-w-[44%] shrink rounded-lg bg-[#E8EEDC] px-2 py-1 text-right text-[11px] font-semibold leading-[16px] text-[#244637]"
        >
          {compactProgress
            ? `${currentStage} · ${step}/${stages.length}`
            : `Step ${step} of ${stages.length}`}
        </Text>
      }
    >
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityValue={{
          min: 0,
          max: stages.length,
          now: step,
          text: `Step ${step} of ${stages.length}, ${currentStage}`,
        }}
        className="flex-row gap-1 rounded-[13px] bg-[#E9EDDF] p-1"
      >
        {stages.map((stage, index) => {
          const active = index === step - 1;
          const complete = index < step - 1;
          return (
            <View
              key={stage}
              className={`min-w-0 flex-1 items-center justify-center gap-0.5 rounded-[9px] px-0.5 py-1.5 ${active ? "bg-[#193F32]" : complete ? "bg-[#D9E6C6]" : ""}`}
            >
              <Text
                className={`text-[11px] font-semibold leading-[14px] tabular-nums ${active ? "text-[#E4F0A8]" : "text-[#435B4D]"}`}
              >
                {index + 1}
              </Text>
              {!compactProgress && (
                <Text
                  className={`text-center text-[10px] font-semibold leading-[13px] ${active ? "text-[#FFF8E9]" : "text-[#435B4D]"}`}
                >
                  {stage}
                </Text>
              )}
            </View>
          );
        })}
      </View>

      <FarmReveal className="gap-1">
        {beforeTitle}
        <Text
          accessibilityRole="header"
          className="text-[26px] leading-[30px] tracking-[-0.6px] text-[#183D31]"
          style={s.serif}
        >
          {title}
        </Text>
        <Text className={setupClasses.body}>{description}</Text>
      </FarmReveal>

      <FarmReveal delay={55} className="gap-3">
        {children}
      </FarmReveal>
    </SetupFrame>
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
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-[44px] flex-row items-center justify-between gap-2 rounded-[12px] border px-3 py-2 active:opacity-75 disabled:opacity-50 ${secondary ? "border-[#DAE1D1] bg-[#FFFCF2]" : "border-[#193F32] bg-[#193F32]"}`}
    >
      <Text
        className={`min-w-0 flex-1 text-[13px] font-semibold leading-[18px] ${secondary ? "text-[#183D31]" : "text-[#FFF8E9]"}`}
      >
        {label}
      </Text>
      <View
        className={`h-[25px] w-[25px] shrink-0 items-center justify-center rounded-full ${secondary ? "bg-[#E8EEDC]" : "bg-[#DDEAA9]"}`}
      >
        <FarmIcon name={icon} size={14} color="#183D31" />
      </View>
    </FarmPressable>
  );
}

export function SetupChoices<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
  compact = false,
}: {
  label: string;
  options: readonly T[];
  value: T | string;
  onChange: (value: T) => void;
  disabled?: boolean;
  compact?: boolean;
}) {
  return (
    <View
      style={compact ? undefined : s.choices}
      className={compact ? "gap-1.5" : undefined}
    >
      <Text
        style={compact ? undefined : s.choiceLabel}
        className={
          compact ? "text-[13px] font-semibold text-[#183D31]" : undefined
        }
      >
        {label}
      </Text>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        style={compact ? undefined : s.choiceRow}
        className={compact ? "flex-row flex-wrap gap-1.5" : undefined}
      >
        {options.map((option) => {
          const selected = value === option;
          return (
            <FarmPressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected, disabled }}
              disabled={disabled}
              onPress={() => onChange(option)}
              style={
                compact
                  ? undefined
                  : [
                      s.choice,
                      selected && s.choiceSelected,
                      disabled && s.disabled,
                    ]
              }
              className={
                compact
                  ? `min-h-[44px] min-w-[44px] max-w-full items-center justify-center rounded-[10px] border px-3 py-1.5 active:opacity-75 disabled:opacity-50 ${selected ? "border-[#A7BA76] bg-[#DEEAAE]" : "border-[#DDE2D3] bg-[#FFFCF2]"}`
                  : undefined
              }
            >
              <Text
                style={
                  compact ? undefined : [s.option, selected && s.optionSelected]
                }
                className={
                  compact
                    ? `text-[12px] leading-[17px] text-[#183D31] ${selected ? "font-bold" : "font-medium"}`
                    : undefined
                }
              >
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
        className="rounded-[10px] bg-[#F8E7E0] p-2.5 text-[13px] leading-[18px] text-[#85332D]"
      >
        {message}
      </Text>
    </FarmReveal>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F6F4E9" },
  page: {
    width: "100%",
    maxWidth: 540,
    alignSelf: "center",
    paddingHorizontal: 15,
    paddingTop: 6,
    paddingBottom: 22,
    gap: 11,
  },
  serif: { fontFamily: farmSerif },
  disabled: { opacity: 0.52 },
  choices: { gap: 7 },
  choiceLabel: { color: c.ink, fontSize: 14, fontWeight: "600" },
  choiceRow: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  choice: {
    backgroundColor: c.white,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: c.line,
    maxWidth: "100%",
    paddingHorizontal: 11,
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  choiceSelected: { backgroundColor: c.lime, borderColor: "#9DAF59" },
  option: { color: c.ink, fontSize: 14, fontWeight: "500" },
  optionSelected: { color: c.forest, fontWeight: "700" },
});
