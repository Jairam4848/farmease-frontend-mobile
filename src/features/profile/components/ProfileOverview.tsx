import { StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { farmColors as c, farmSerif } from "@/features/dashboard/theme";

import { profileTones } from "../profile-content";

export function ProfileTopBar({
  pending,
  onReminders,
  onSettings,
}: {
  pending: number;
  onReminders: () => void;
  onSettings: () => void;
}) {
  return (
    <View style={s.topBar}>
      <View style={s.brandMark}>
        <FarmIcon name="sprout" color={c.forest} size={24} />
      </View>
      <Text accessibilityRole="header" style={s.brandName}>
        FarmEase
      </Text>
      <FarmPressable
        accessibilityRole="button"
        accessibilityLabel={`Farm reminders, ${pending} pending`}
        style={s.toolbarButton}
        onPress={onReminders}
      >
        <FarmIcon name="bell" color={c.forest} size={22} />
        {pending > 0 && (
          <View accessible={false} style={s.badge}>
            <Text
              accessible={false}
              allowFontScaling={false}
              style={s.badgeText}
            >
              {pending > 99 ? "99+" : pending}
            </Text>
          </View>
        )}
      </FarmPressable>
      <FarmPressable
        accessibilityRole="button"
        accessibilityLabel="Profile settings"
        style={s.toolbarButton}
        onPress={onSettings}
      >
        <FarmIcon name="settings" color={c.forest} size={21} />
      </FarmPressable>
    </View>
  );
}

export function FarmActivity({
  pending,
  onDetails,
}: {
  pending: number;
  onDetails: () => void;
}) {
  return (
    <FarmReveal delay={95}>
      <FarmPressable
        accessibilityRole="button"
        onPress={onDetails}
        style={s.activity}
      >
        <View style={s.activityIcon}>
          <FarmIcon name="leaf" size={23} color={c.forest} />
        </View>
        <View style={s.activityCopy}>
          <Text style={s.activityTitle}>Farm activity</Text>
          <Text style={s.activityDescription}>
            {pending
              ? `${pending} pending ${pending === 1 ? "task" : "tasks"}`
              : "All tasks complete"}
          </Text>
        </View>
        <View style={s.details}>
          <Text style={s.detailsText}>View details</Text>
          <FarmIcon name="chevron" size={15} color={c.forest} />
        </View>
      </FarmPressable>
    </FarmReveal>
  );
}

const s = StyleSheet.create({
  topBar: { flexDirection: "row", alignItems: "center", gap: 8 },
  brandMark: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: c.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    flex: 1,
    color: c.forest,
    fontFamily: farmSerif,
    fontSize: 26,
    letterSpacing: -0.65,
  },
  toolbarButton: {
    width: 44,
    height: 44,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    right: 1,
    top: 1,
    minWidth: 17,
    minHeight: 17,
    paddingHorizontal: 3,
    borderRadius: 9,
    backgroundColor: c.clay,
    borderWidth: 1,
    borderColor: c.white,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { color: c.white, fontSize: 10, fontWeight: "700" },
  activity: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    paddingVertical: 9,
    paddingHorizontal: 11,
    gap: 9,
    backgroundColor: profileTones.leaf.background,
    borderColor: "#D8E3C6",
    borderWidth: 1,
    borderRadius: 10,
  },
  activityIcon: {
    width: 35,
    height: 35,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: "#CFDDB8",
  },
  activityCopy: { flex: 1, minWidth: 95, gap: 2 },
  activityTitle: { color: c.forest, fontSize: 16, fontWeight: "700" },
  activityDescription: { color: c.muted, fontSize: 13, lineHeight: 18 },
  details: { flexDirection: "row", alignItems: "center", gap: 2 },
  detailsText: { color: c.forest, fontSize: 13, fontWeight: "700" },
});
