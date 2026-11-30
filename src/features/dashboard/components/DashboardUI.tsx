import { StatusBar } from "expo-status-bar";
import { type ComponentProps, type ReactNode, useId, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { inputStyles } from "@/components/ui/input-styles";

import { farmColors as c, farmSerif } from "../theme";
import { FarmIcon } from "./FarmIcon";
import { FarmPressable, FarmReveal, useFarmReducedMotion } from "./FarmMotion";
import { farmTabBarHeight } from "./FarmTabBar";

export const compactDashboardHorizontalPadding = 18;
export const dashboardPageMaxWidth = 560;

export function DashboardPage({
  children,
  toolbar,
  title,
  accent,
  eyebrow = "YOUR FARM, IN FOCUS",
  compact = false,
  animateEntrance = true,
  contentSpacing,
}: {
  children: ReactNode;
  toolbar?: ReactNode;
  title?: string;
  accent?: string;
  eyebrow?: string;
  compact?: boolean;
  animateEntrance?: boolean;
  contentSpacing?: {
    horizontalPadding: number;
    topPadding: number;
    sectionGap: number;
  };
}) {
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const gap = contentSpacing?.sectionGap ?? (compact ? 20 : 24);
  return (
    <SafeAreaView style={s.screen} edges={["top", "left", "right"]}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={[
          s.page,
          compact && {
            paddingHorizontal: compactDashboardHorizontalPadding,
            paddingTop: 12,
          },
          contentSpacing && {
            paddingHorizontal: contentSpacing.horizontalPadding,
            paddingTop: contentSpacing.topPadding,
          },
          {
            paddingBottom:
              farmTabBarHeight + Math.max(insets.bottom, 8) + 24 +
              Math.max(0, fontScale - 1) * 32,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {toolbar}
        {title && (
          <View>
            <View style={s.topLine}>
              <Text style={s.eyebrow}>{eyebrow}</Text>
              <DemoBadge />
            </View>
            <Text accessibilityRole="header" style={s.pageTitle}>
              {title}
              {accent && <Text style={s.serif}> {accent}</Text>}
            </Text>
          </View>
        )}
        {animateEntrance ? (
          <FarmReveal style={{ gap }}>{children}</FarmReveal>
        ) : (
          <View style={{ gap }}>{children}</View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export function DemoBadge() {
  return (
    <View style={s.demoBadge}>
      <View style={s.demoDot} />
      <Text style={s.demoText}>DEMO FARM</Text>
    </View>
  );
}

export function SectionHeading({
  title,
  action,
  onPress,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={s.sectionHeading}>
      <Text accessibilityRole="header" style={s.sectionTitle}>
        {title}
      </Text>
      {action && (
        <FarmPressable
          accessibilityRole="button"
          onPress={onPress}
          style={s.textAction}
        >
          <Text style={s.textActionLabel}>{action} ↗</Text>
        </FarmPressable>
      )}
    </View>
  );
}

export function FarmButton({
  title,
  onPress,
  light = false,
}: {
  title: string;
  onPress: () => void;
  light?: boolean;
}) {
  return (
    <FarmPressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        light && s.lightButton,
        pressed && { opacity: 0.75 },
      ]}
    >
      <Text style={[s.buttonLabel, light && { color: c.ink }]}>{title}</Text>
      <FarmIcon name="arrow" color={light ? c.ink : c.lime} size={19} />
    </FarmPressable>
  );
}

export function DemoNote({
  children = "Sample farm data. Changes stay in this demo and reset when the app restarts.",
}: {
  children?: ReactNode;
}) {
  return <Text style={s.demoNote}>{children}</Text>;
}

export function DashboardModal({
  title,
  visible,
  onClose,
  children,
  compact = false,
}: {
  title: string;
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
  compact?: boolean;
}) {
  const reduced = useFarmReducedMotion();
  return (
    <Modal
      transparent
      aria-label={title}
      visible={visible}
      animationType={reduced ? "none" : "fade"}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={s.modalOverlay}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close dialog"
        />
        <SafeAreaView style={[s.modalSheet, compact && s.compactModalSheet]} edges={["bottom"]}>
          <View style={[s.modalHeader, compact && s.compactModalHeader]}>
            <Text accessibilityRole="header" style={[s.sectionTitle, compact && s.compactModalTitle]}>
              {title}
            </Text>
            <FarmPressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              style={s.closeButton}
            >
              <FarmIcon name="close" />
            </FarmPressable>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[s.modalBody, compact && s.compactModalBody]}
          >
            {visible && (
              <FarmReveal key={title} style={[s.modalContent, compact && s.compactModalContent]}>
                {children}
              </FarmReveal>
            )}
          </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function FarmInput({
  label,
  error,
  style,
  ...props
}: ComponentProps<typeof TextInput> & { label: string; error?: string }) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  return (
    <View style={inputStyles.field}>
      <Text style={s.inputLabel}>{label}</Text>
      <View
        nativeID={`farmease-auth-field-${id}`}
        style={[
          s.inputRow,
          focused && { borderColor: c.forest },
          !!error && { borderColor: c.error },
        ]}
      >
        <TextInput
          {...props}
          nativeID={`farmease-auth-input-${id}`}
          accessibilityLabel={label}
          accessibilityHint={error}
          placeholderTextColor="#8A947F"
          onFocus={(event) => {
            setFocused(true);
            props.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            props.onBlur?.(event);
          }}
          style={[s.input, props.multiline && inputStyles.multiline, style]}
        />
      </View>
      {error && (
        <Text accessibilityRole="alert" style={s.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

export const dashboardStyles = StyleSheet.create({
  body: { color: c.muted, fontSize: 15, lineHeight: 23 },
  card: {
    backgroundColor: c.white,
    borderRadius: 22,
    padding: 19,
    borderWidth: 1,
    borderColor: c.line,
    gap: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  title: { color: c.ink, fontSize: 20, fontWeight: "600", letterSpacing: -0.5 },
  eyebrow: {
    color: c.muted,
    fontSize: 9,
    letterSpacing: 1.3,
    fontWeight: "600",
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: c.sage,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  badgeText: { color: c.forest, fontSize: 10, fontWeight: "500" },
  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  filter: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 17,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
  },
  filterSelected: { backgroundColor: c.forest, borderColor: c.forest },
  filterText: { color: c.muted, fontSize: 12, fontWeight: "500" },
  filterTextSelected: { color: c.paper },
  success: {
    padding: 14,
    borderRadius: 14,
    backgroundColor: c.sage,
    color: c.forest,
    fontSize: 13,
    lineHeight: 20,
  },
});

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.paper },
  page: {
    paddingHorizontal: 22,
    paddingTop: 18,
    paddingBottom: 24,
    width: "100%",
    maxWidth: dashboardPageMaxWidth,
    alignSelf: "center",
    gap: 25,
  },
  topLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    flexWrap: "wrap",
    marginBottom: 14,
  },
  eyebrow: { color: c.muted, fontSize: 11, letterSpacing: 1.3, fontWeight: "600" },
  pageTitle: {
    color: c.ink,
    fontSize: 37,
    lineHeight: 44,
    fontWeight: "600",
    letterSpacing: -1.7,
  },
  serif: {
    color: "#768D54",
    fontFamily: farmSerif,
    fontStyle: "italic",
    fontWeight: "400",
  },
  demoBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#D7DECB",
  },
  demoDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: "#789549" },
  demoText: { color: c.muted, fontSize: 10, letterSpacing: 0.8, fontWeight: "600" },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 12,
  },
  sectionTitle: {
    flexShrink: 1,
    color: c.ink,
    fontFamily: farmSerif,
    fontSize: 24,
    letterSpacing: -0.5,
  },
  textAction: { minHeight: 36, justifyContent: "center" },
  textActionLabel: { color: c.clay, fontSize: 14, fontWeight: "700" },
  button: {
    minHeight: 52,
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: c.forest,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  lightButton: { backgroundColor: c.lime },
  buttonLabel: {
    color: c.paper,
    fontSize: 15,
    fontWeight: "700",
    flexShrink: 1,
  },
  demoNote: { color: c.muted, fontSize: 13, lineHeight: 20 },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(8,28,23,0.55)",
  },
  modalSheet: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    maxHeight: "90%",
    backgroundColor: c.paper,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  closeButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  modalBody: { paddingBottom: 25 },
  modalContent: { gap: 17 },
  compactModalSheet: { paddingHorizontal: 12, paddingTop: 6, borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  compactModalHeader: { marginBottom: 6 },
  compactModalTitle: { fontSize: 19, fontWeight: "600" },
  compactModalBody: { paddingBottom: 12 },
  compactModalContent: { gap: 9 },
  inputLabel: { ...inputStyles.label, color: c.ink },
  inputRow: {
    ...inputStyles.frame,
    borderColor: c.line,
    backgroundColor: c.white,
  },
  input: {
    ...inputStyles.text,
    color: c.ink,
    outlineWidth: 0,
  },
  error: { color: c.error, fontSize: 12 },
});
