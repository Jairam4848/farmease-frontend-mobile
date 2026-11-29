import { Image } from "expo-image";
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

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { farmColors as c, farmSerif } from "@/features/dashboard/theme";

const fieldPhoto = require("../../../../assets/images/farm/tractor-field.jpg");

export function PhoneAuthFrame({
  children,
  onBack,
  headerAction,
}: {
  children: ReactNode;
  onBack?: () => void;
  headerAction?: ReactNode;
}) {
  return (
    <SafeAreaView edges={["top", "left", "right", "bottom"]} style={s.safe}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={s.safe}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.scroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={s.topBar}>
            {onBack && (
              <FarmPressable
                accessibilityRole="button"
                accessibilityLabel="Back"
                onPress={onBack}
                style={s.back}
              >
                <FarmIcon name="back" size={20} color={c.forest} />
              </FarmPressable>
            )}
            <View style={s.brandMark}>
              <FarmIcon name="sprout" color={c.forest} size={21} />
            </View>
            <Text style={s.brandName}>FarmEase</Text>
            {headerAction}
          </View>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function PhoneAuthHeading({
  title,
  detail,
  showPhoto = false,
}: {
  title: string;
  detail: string;
  showPhoto?: boolean;
}) {
  return (
    <FarmReveal style={s.heading}>
      {showPhoto && (
        <Image
          source={fieldPhoto}
          contentPosition="right"
          contentFit="cover"
          accessible={false}
          style={s.headingPhoto}
        />
      )}
      <Text accessibilityRole="header" style={s.title}>
        {title}
      </Text>
      <Text style={s.description}>{detail}</Text>
    </FarmReveal>
  );
}

export function PhoneAuthAction({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <FarmPressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={[s.action, disabled && s.actionDisabled]}
    >
      <Text style={s.actionText}>{label}</Text>
      <FarmIcon name="forward" size={19} color={c.lime} />
    </FarmPressable>
  );
}

export function PhoneAuthLink({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <FarmPressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={s.link}
    >
      <Text style={[s.linkText, disabled && s.linkDisabled]}>{label}</Text>
    </FarmPressable>
  );
}

export function PhoneAuthError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <Text accessibilityRole="alert" style={s.error}>
      {message}
    </Text>
  );
}

export const phoneAuthStyles = StyleSheet.create({
  form: {
    gap: 12,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
    borderRadius: 17,
    padding: 17,
  },
  field: { gap: 7 },
  label: { color: c.ink, fontSize: 14, fontWeight: "700" },
  inputFrame: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD3BC",
    borderRadius: 11,
    backgroundColor: c.paper,
  },
  inputFocused: { borderColor: c.forest },
  inputInvalid: { borderColor: c.error },
  input: {
    flex: 1,
    minHeight: 53,
    minWidth: 0,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 17,
    fontWeight: "600",
    color: c.ink,
    outlineWidth: 0,
  },
  note: { color: c.muted, fontSize: 14, lineHeight: 21 },
});

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: c.paper },
  scroll: {
    width: "100%",
    maxWidth: 540,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 19,
  },
  topBar: { flexDirection: "row", alignItems: "center", gap: 8 },
  back: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
  },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.lime,
  },
  brandName: {
    flex: 1,
    color: c.forest,
    fontFamily: farmSerif,
    fontSize: 24,
    letterSpacing: -0.5,
  },
  heading: { gap: 7 },
  headingPhoto: {
    width: "100%",
    height: 125,
    borderRadius: 18,
    backgroundColor: c.sage,
    marginBottom: 7,
  },
  title: {
    color: c.forest,
    fontFamily: farmSerif,
    fontSize: 37,
    letterSpacing: -1.15,
  },
  description: { color: c.muted, fontSize: 16, lineHeight: 23 },
  action: {
    minHeight: 52,
    backgroundColor: c.forest,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  actionDisabled: { backgroundColor: "#536852" },
  actionText: {
    color: c.white,
    fontSize: 15,
    fontWeight: "700",
    flexShrink: 1,
  },
  link: { minHeight: 44, justifyContent: "center", alignItems: "flex-start" },
  linkText: {
    color: c.forest,
    fontSize: 14,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  linkDisabled: { color: c.muted, textDecorationLine: "none" },
  error: { color: c.error, fontSize: 14, lineHeight: 20, fontWeight: "600" },
});
