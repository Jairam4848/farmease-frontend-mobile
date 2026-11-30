import { router, type Href } from "expo-router";
import { type ReactNode, type Ref } from "react";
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

export function HomeDestination({
  children,
  footer,
  scrollRef,
  onContentSizeChange,
}: {
  children: ReactNode;
  footer?: ReactNode;
  scrollRef?: Ref<ScrollView>;
  onContentSizeChange?: (width: number, height: number) => void;
}) {
  return (
    <SafeAreaView edges={["left", "right", "bottom"]} style={s.safeArea}>
      <KeyboardAvoidingView
        style={s.frame}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          ref={scrollRef}
          onContentSizeChange={onContentSizeChange}
          contentContainerStyle={s.page}
          keyboardShouldPersistTaps="handled"
        >
          <FarmReveal style={s.content}>{children}</FarmReveal>
        </ScrollView>
        {footer && <View style={s.footer}>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function DestinationLink({
  href,
  label,
  icon = "forward",
  detail,
}: {
  href: Href;
  label: string;
  icon?: FarmIconName;
  detail?: string;
}) {
  return (
    <FarmPressable
      accessibilityRole="button"
      onPress={() => router.navigate(href)}
      style={s.link}
    >
      <View style={s.linkIcon}>
        <FarmIcon name={icon} size={20} color={c.forest} />
      </View>
      <View style={s.linkCopy}>
        <Text style={s.linkTitle}>{label}</Text>
        {detail && <Text style={homeDetailStyles.small}>{detail}</Text>}
      </View>
      <FarmIcon name="chevron" size={17} color={c.forest} />
    </FarmPressable>
  );
}

export const homeDetailStyles = StyleSheet.create({
  section: { gap: 9 },
  title: {
    color: c.forest,
    fontFamily: farmSerif,
    fontSize: 34,
    letterSpacing: -0.95,
  },
  sectionTitle: {
    color: c.forest,
    fontFamily: farmSerif,
    fontSize: 24,
    letterSpacing: -0.45,
  },
  body: { color: c.muted, fontSize: 15, lineHeight: 23 },
  small: { color: c.muted, fontSize: 13, lineHeight: 18 },
  panel: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
    padding: 14,
    gap: 8,
  },
});

const s = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: c.paper },
  frame: { flex: 1 },
  page: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 24,
  },
  content: { gap: 18 },
  footer: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 560,
    paddingHorizontal: 18,
    paddingBottom: 10,
    paddingTop: 9,
  },
  link: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    minHeight: 59,
    padding: 9,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
  },
  linkIcon: {
    width: 39,
    height: 39,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.sage,
  },
  linkCopy: { flex: 1, gap: 2 },
  linkTitle: { color: c.ink, fontSize: 15, fontWeight: "700" },
});
