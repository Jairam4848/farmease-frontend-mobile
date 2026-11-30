import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { type ReactNode } from "react";
import {
  KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import { farmTabBarHeight } from "@/features/dashboard/components/FarmTabBar";
import { FarmBrandHeader } from "@/features/dashboard/components/FarmWorkspaceUI";
import { farmColors as c } from "@/features/dashboard/theme";

export function FarmPage({
  title,
  detail,
  children,
  tab = false,
}: {
  title?: string;
  detail?: string;
  children: ReactNode;
  tab?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const showHeading = !tab || Boolean(title || detail);
  return (
    <SafeAreaView style={s.screen} edges={["left", "right", "top", "bottom"]}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={s.screen}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={!tab}
          contentContainerStyle={[
            s.page,
            tab && {
              paddingBottom: farmTabBarHeight + Math.max(8, insets.bottom) + 12,
            },
          ]}
        >
          <FarmBrandHeader />
          {showHeading && (
            <View style={s.heading}>
              {!tab && (
                <FarmPressable
                  accessibilityRole="button"
                  accessibilityLabel="Back"
                  style={s.back}
                  onPress={() =>
                    router.canGoBack()
                      ? router.back()
                      : router.replace("/(tabs)/farm")
                  }
                >
                  <FarmIcon name="back" size={17} />
                </FarmPressable>
              )}
              <View style={s.copy}>
                {!!title && (
                  <Text accessibilityRole="header" style={s.title}>
                    {title}
                  </Text>
                )}
                {!!detail && <Text style={farmFlowStyles.small}>{detail}</Text>}
              </View>
            </View>
          )}
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function FarmBlock({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <View style={s.block}>
      {!!title && (
        <Text accessibilityRole="header" style={farmFlowStyles.label}>
          {title}
        </Text>
      )}
      {children}
    </View>
  );
}

export function FarmRow({
  title,
  detail,
  onPress,
}: {
  title: string;
  detail?: string;
  onPress?: () => void;
}) {
  const content = (
    <>
      <View style={s.copy}>
        <Text style={farmFlowStyles.label}>{title}</Text>
        {!!detail && <Text style={farmFlowStyles.small}>{detail}</Text>}
      </View>
      {onPress && <FarmIcon name="chevron" size={15} color={c.muted} />}
    </>
  );
  return onPress ? (
    <FarmPressable accessibilityRole="button" onPress={onPress} style={s.row}>
      {content}
    </FarmPressable>
  ) : (
    <View style={s.row}>{content}</View>
  );
}

export function FarmAction({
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
      disabled={disabled}
      accessibilityState={{ disabled }}
      onPress={onPress}
      style={[s.action, disabled && s.disabled]}
    >
      <Text style={[farmFlowStyles.label, s.actionLabel]}>{label}</Text>
      <FarmIcon name="forward" size={16} color={c.lime} />
    </FarmPressable>
  );
}

export const farmFlowStyles = StyleSheet.create({
  body: { color: c.ink, fontSize: 14, lineHeight: 20 },
  small: { color: c.muted, fontSize: 13, lineHeight: 18 },
  label: { color: c.ink, fontSize: 14, lineHeight: 20, fontWeight: "600" },
  section: { gap: 8 },
});

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.paper },
  page: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    padding: 12,
    gap: 10,
  },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 44,
  },
  back: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.white,
    borderRadius: 8,
  },
  title: { color: c.forest, fontSize: 21, fontWeight: "600" },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  block: {
    gap: 4,
    padding: 9,
    backgroundColor: c.white,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 9,
  },
  row: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 4,
    gap: 8,
  },
  action: {
    minHeight: 44,
    borderRadius: 8,
    backgroundColor: c.forest,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 8,
  },
  actionLabel: { color: c.white, flexShrink: 1 },
  disabled: { opacity: 0.6 },
});
