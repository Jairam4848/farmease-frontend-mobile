import { router, useFocusEffect, type Href } from "expo-router";
import { useCallback, type ReactNode } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import { farmColors as c } from "@/features/dashboard/theme";

import { FarmAction } from "./FarmFlowUI";

export function FarmFormSheet({
  title,
  fallback,
  action,
  busy = false,
  error,
  children,
}: {
  title: string;
  fallback: Href;
  action?: { label: string; onPress: () => void };
  busy?: boolean;
  error?: string;
  children: ReactNode;
}) {
  const close = useCallback(() => {
    if (busy) return;
    Keyboard.dismiss();
    if (router.canGoBack()) router.back();
    else router.replace(fallback);
  }, [busy, fallback]);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== "web") return;
      function onKeyDown(event: KeyboardEvent) {
        if (event.key === "Escape" && !event.defaultPrevented) close();
      }
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }, [close]),
  );

  return (
    <KeyboardAvoidingView
      style={s.overlay}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <SafeAreaView
        edges={["left", "right", "bottom"]}
        style={s.sheet}
        role="dialog"
        aria-label={title}
        aria-modal
        onAccessibilityEscape={close}
      >
        <View style={s.header}>
          <View style={s.brand}>
            <FarmIcon name="sprout" size={19} color={c.forest} />
          </View>
          <Text accessibilityRole="header" style={s.title}>
            {title}
          </Text>
          <FarmPressable
            accessibilityRole="button"
            accessibilityLabel="Close form"
            accessibilityState={{ disabled: busy }}
            disabled={busy}
            onPress={close}
            style={[s.close, busy && s.disabled]}
          >
            <FarmIcon name="close" size={20} color={c.forest} />
          </FarmPressable>
        </View>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.content}
        >
          {children}
        </ScrollView>
        {(action || error) && (
          <View style={s.footer}>
            {!!error && (
              <Text accessibilityRole="alert" style={s.error}>
                {error}
              </Text>
            )}
            {action && <FarmAction {...action} disabled={busy} />}
          </View>
        )}
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    backgroundColor: "rgba(18, 35, 26, 0.44)",
  },
  sheet: {
    width: "100%",
    maxWidth: 560,
    maxHeight: "90%",
    flexShrink: 1,
    backgroundColor: c.paper,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    overflow: "hidden",
  },
  header: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    paddingRight: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderBottomWidth: 1,
    borderColor: c.line,
  },
  brand: {
    backgroundColor: c.lime,
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { flex: 1, color: c.forest, fontSize: 19, fontWeight: "600" },
  close: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: { opacity: 0.5 },
  content: { padding: 12, gap: 8 },
  footer: {
    backgroundColor: c.white,
    borderTopWidth: 1,
    borderColor: c.line,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 6,
  },
  error: { color: c.error, fontSize: 13, lineHeight: 18 },
});
