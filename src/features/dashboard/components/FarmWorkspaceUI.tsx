import { Image } from "expo-image";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { useDemoFarm } from "../demo-store";
import { farmColors as c, farmSerif } from "../theme";
import { FarmIcon, type FarmIconName } from "./FarmIcon";
import { FarmPressable } from "./FarmMotion";

const avatar = require("../../../../assets/images/home/farmer.jpg");

export function FarmBrandHeader() {
  const { tasks } = useDemoFarm();
  const pendingCount = tasks.filter((task) => !task.done).length;

  return <FarmToolbar title="FarmEase" pendingCount={pendingCount} />;
}

export function FarmToolbar({
  title,
  pendingCount,
  subtitle,
  dense = false,
}: {
  title: string;
  pendingCount: number;
  subtitle?: string;
  dense?: boolean;
}) {
  const titleClass = dense
    ? "min-w-0 flex-1 text-[20px] font-bold leading-6 tracking-[-0.4px] text-farm-forest"
    : undefined;
  const controlClass = dense
    ? "min-h-[44px] w-[44px] items-center justify-center rounded-xl active:opacity-75"
    : undefined;

  return (
    <View
      className={dense ? "min-h-[44px] flex-row items-center gap-1.5" : undefined}
      style={dense ? undefined : s.toolbar}
    >
      <View
        className={
          dense
            ? "mr-0.5 h-8 w-8 items-center justify-center rounded-[10px] bg-farm-lime"
            : undefined
        }
        style={dense ? undefined : s.brand}
      >
        <FarmIcon name="sprout" size={dense ? 19 : 23} color={c.forest} />
      </View>
      {subtitle ? (
        <View style={s.toolbarCopy}>
          <Text
            accessibilityRole="header"
            className={titleClass}
            style={dense ? undefined : s.title}
          >
            {title}
          </Text>
          <Text style={s.subtitle}>{subtitle}</Text>
        </View>
      ) : (
        <Text
          accessibilityRole="header"
          className={titleClass}
          style={dense ? undefined : s.title}
        >
          {title}
        </Text>
      )}
      <FarmPressable
        accessibilityRole="button"
        accessibilityLabel={`Farm reminders, ${pendingCount} pending`}
        onPress={() => router.navigate("/(tabs)/notifications")}
        className={controlClass}
        style={
          dense
            ? undefined
            : ({ pressed }) => [s.toolbarButton, pressed && s.pressed]
        }
      >
        <FarmIcon name="bell" size={dense ? 19 : 22} />
        {pendingCount > 0 &&
          (dense ? (
            <View
              accessible={false}
              className="absolute right-2.5 top-2 h-2 w-2 rounded-full border border-farm-paper bg-farm-clay"
            />
          ) : (
            <View accessible={false} style={s.notificationDot} />
          ))}
      </FarmPressable>
      <FarmPressable
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        onPress={() => router.navigate("/(tabs)/profile")}
        className={controlClass}
        style={
          dense
            ? undefined
            : ({ pressed }) => [s.toolbarButton, pressed && s.pressed]
        }
      >
        <Image
          source={avatar}
          contentFit="cover"
          accessible={false}
          style={dense ? s.denseAvatar : s.avatar}
        />
      </FarmPressable>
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
        <FarmPressable
          accessibilityRole="button"
          onPress={onAction}
          style={({ pressed }) => [s.headingAction, pressed && s.pressed]}
        >
          <Text style={s.headingActionLabel}>{action}</Text>
          <FarmIcon name="forward" size={16} color={c.forest} />
        </FarmPressable>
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
    <FarmPressable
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
    </FarmPressable>
  );
}

export const workspaceStyles = StyleSheet.create({
  list: {
    paddingHorizontal: 14,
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
    gap: 9,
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
    fontSize: 25,
    fontWeight: "700",
    color: c.forest,
    letterSpacing: -0.65,
  },
  toolbarCopy: { flex: 1 },
  subtitle: { color: c.muted, fontSize: 13, fontWeight: "500" },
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
  denseAvatar: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: c.sage,
  },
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
    fontFamily: farmSerif,
    fontSize: 24,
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
    minHeight: 58,
    gap: 11,
    paddingVertical: 8,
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
  actionTitle: { fontSize: 15, fontWeight: "700", color: c.ink },
  actionDetail: { fontSize: 13, lineHeight: 18, color: c.muted },
});
