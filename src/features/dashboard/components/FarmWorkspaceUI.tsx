import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { farmColors as c } from "../theme";
import { FarmIcon, type FarmIconName } from "./FarmIcon";

const avatar = require("../../../../assets/images/home/farmer.jpg");

export function FarmToolbar({
  title,
  pendingCount,
  subtitle,
}: {
  title: string;
  pendingCount: number;
  subtitle?: string;
}) {
  return (
    <View style={s.toolbar}>
      <View style={s.brand}>
        <FarmIcon name="sprout" size={23} color={c.forest} />
      </View>
      {subtitle ? (
        <View style={s.toolbarCopy}>
          <Text accessibilityRole="header" style={s.title}>
            {title}
          </Text>
          <Text style={s.subtitle}>{subtitle}</Text>
        </View>
      ) : (
        <Text accessibilityRole="header" style={s.title}>
          {title}
        </Text>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Farm reminders, ${pendingCount} pending`}
        onPress={() => router.navigate("/(tabs)/notifications")}
        style={({ pressed }) => [s.toolbarButton, pressed && s.pressed]}
      >
        <FarmIcon name="bell" size={22} />
        {pendingCount > 0 && (
          <View accessible={false} style={s.notificationDot} />
        )}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        onPress={() => router.navigate("/(tabs)/profile")}
        style={({ pressed }) => [s.toolbarButton, pressed && s.pressed]}
      >
        <Image
          source={avatar}
          contentFit="cover"
          accessible={false}
          style={s.avatar}
        />
      </Pressable>
    </View>
  );
}

export function WorkspaceHeading({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={s.headingRow}>
      <Text accessibilityRole="header" style={s.heading}>
        {title}
      </Text>
      {action && onAction && (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={({ pressed }) => [s.headingAction, pressed && s.pressed]}
        >
          <Text style={s.headingActionLabel}>{action}</Text>
          <FarmIcon name="forward" size={16} color={c.forest} />
        </Pressable>
      )}
    </View>
  );
}

export function WorkspaceAction({
  icon,
  title,
  detail,
  tone = c.sage,
  divider = false,
  onPress,
}: {
  icon: FarmIconName;
  title: string;
  detail?: string;
  tone?: string;
  divider?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={detail ? `${title}, ${detail}` : title}
      onPress={onPress}
      style={({ pressed }) => [
        s.actionRow,
        divider && s.divider,
        pressed && s.pressed,
      ]}
    >
      <View style={[s.actionIcon, { backgroundColor: tone }]}>
        <FarmIcon name={icon} size={19} color={c.forest} />
      </View>
      <View style={s.actionCopy}>
        <Text style={s.actionTitle}>{title}</Text>
        {detail && <Text style={s.actionDetail}>{detail}</Text>}
      </View>
      <FarmIcon name="chevron" size={16} color={c.forest} />
    </Pressable>
  );
}

export const workspaceStyles = StyleSheet.create({
  list: {
    paddingHorizontal: 8,
    backgroundColor: c.white,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 18,
  },
  pressed: { opacity: 0.72 },
});

const s = StyleSheet.create({
  toolbar: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    minHeight: 44,
  },
  brand: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: c.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    fontSize: 24,
    fontWeight: "700",
    color: c.forest,
    letterSpacing: -0.65,
  },
  toolbarCopy: { flex: 1 },
  subtitle: { color: c.ink, fontSize: 11, fontWeight: "500" },
  toolbarButton: {
    width: 44,
    minHeight: 44,
    borderRadius: 14,
    backgroundColor: c.white,
    borderWidth: 1,
    borderColor: c.line,
    alignItems: "center",
    justifyContent: "center",
  },
  notificationDot: {
    position: "absolute",
    right: 8,
    top: 7,
    backgroundColor: c.clay,
    borderColor: c.white,
    borderWidth: 1,
    borderRadius: 5,
    width: 9,
    height: 9,
  },
  avatar: { width: 30, height: 30, borderRadius: 10, backgroundColor: c.sage },
  pressed: workspaceStyles.pressed,
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    minHeight: 28,
  },
  heading: {
    flex: 1,
    color: c.ink,
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  headingAction: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    maxWidth: "47%",
  },
  headingActionLabel: {
    flexShrink: 1,
    color: c.forest,
    fontSize: 13,
    fontWeight: "600",
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 50,
    gap: 8,
    paddingVertical: 5,
  },
  divider: { borderTopWidth: 1, borderColor: c.line },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  actionCopy: { flex: 1, gap: 2 },
  actionTitle: { fontSize: 14, fontWeight: "600", color: c.ink },
  actionDetail: { fontSize: 12, color: c.forest },
});
