import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router, type Href } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import {
  FarmIcon,
  type FarmIconName,
} from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { farmColors as c } from "@/features/dashboard/theme";

const ledgerPhoto = require("../../../../assets/images/farm/tractor-field.jpg");

type FarmArea = {
  title: string;
  detail: string;
  icon: FarmIconName;
  href: Href;
  surface: string;
  badge: string;
  accent: string;
};

const areas: FarmArea[] = [
  {
    title: "My Lands",
    detail: "Parcels, soil and tenure",
    icon: "pin",
    href: "/(farm)/lands",
    surface: "#EAF0E0",
    badge: "#D6E4CB",
    accent: "#35553B",
  },
  {
    title: "Crop Management",
    detail: "Growth and harvest logs",
    icon: "sprout",
    href: "/(farm)/crops",
    surface: "#F8F0DB",
    badge: "#F1E2BE",
    accent: "#77531E",
  },
  {
    title: "Crop Rotation",
    detail: "Soil, nutrients and plans",
    icon: "rotation",
    href: "/(farm)/rotation",
    surface: "#EAEBDD",
    badge: "#DCDEC6",
    accent: "#4E5933",
  },
  {
    title: "Irrigation Management",
    detail: "Water and schedules",
    icon: "drop",
    href: "/(farm)/irrigation",
    surface: "#E6F0EF",
    badge: "#D2E4E4",
    accent: "#295761",
  },
  {
    title: "Crop Protection",
    detail: "Devices and incidents",
    icon: "shield",
    href: "/(farm)/protection",
    surface: "#F6E8DD",
    badge: "#EED9CA",
    accent: "#823F2D",
  },
  {
    title: "Farm Reports",
    detail: "Yield and expenses",
    icon: "trend",
    href: "/(farm)/reports",
    surface: "#EBEEE5",
    badge: "#D9E1D1",
    accent: "#3A5847",
  },
];

export function FarmLedger({
  location,
  metrics,
  showPhoto,
}: {
  location?: string;
  metrics: readonly { label: string; value: string | number }[];
  showPhoto: boolean;
}) {
  return (
    <FarmReveal style={s.ledger}>
      <View style={s.ledgerCopy}>
        <View style={s.location}>
          <FarmIcon name="pin" size={15} color={c.lime} />
          <Text style={s.locationText}>
            {location ?? "Land location unavailable"}
          </Text>
        </View>
        <View style={s.metrics}>
          {metrics.map(({ label, value }) => (
            <View key={label} style={s.metric}>
              <Text style={s.metricValue}>{value}</Text>
              <Text style={s.metricLabel}>{label}</Text>
            </View>
          ))}
        </View>
      </View>
      {showPhoto && (
        <View pointerEvents="none" style={s.ledgerPhoto}>
          <Image
            source={ledgerPhoto}
            contentFit="cover"
            contentPosition="right"
            accessible={false}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={[c.forest, `${c.forest}A6`, `${c.forest}00`]}
            locations={[0, 0.26, 1]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={s.ledgerPhotoFade}
          />
        </View>
      )}
    </FarmReveal>
  );
}

export function FarmManagement({ singleColumn }: { singleColumn: boolean }) {
  return (
    <FarmReveal style={s.section} delay={60}>
      <Text accessibilityRole="header" style={s.sectionTitle}>
        Farm management
      </Text>
      <View style={s.tiles}>
        {areas.map((area) => (
          <FarmPressable
            key={area.title}
            accessibilityRole="button"
            onPress={() => router.navigate(area.href)}
            style={[
              s.tile,
              { backgroundColor: area.surface },
              singleColumn && s.singleColumn,
            ]}
          >
            <View style={s.tileTop}>
              <View style={[s.tileIcon, { backgroundColor: area.badge }]}>
                <FarmIcon name={area.icon} size={17} color={area.accent} />
              </View>
              <FarmIcon name="arrow" size={13} color={area.accent} />
            </View>
            <View style={s.tileCopy}>
              <Text style={s.tileTitle}>{area.title}</Text>
              <Text style={s.tileDetail}>{area.detail}</Text>
            </View>
          </FarmPressable>
        ))}
      </View>
    </FarmReveal>
  );
}

export function FarmActivities({ pending }: { pending: number }) {
  return (
    <FarmReveal style={s.section} delay={100}>
      <Text accessibilityRole="header" style={s.sectionTitle}>
        Farm activities
      </Text>
      <View style={s.activityModule}>
        <FarmPressable
          accessibilityRole="button"
          onPress={() => router.navigate("/(home)/activities")}
          style={s.calendar}
        >
          <View style={s.calendarIcon}>
            <FarmIcon name="clipboard" size={17} color={c.forest} />
          </View>
          <View style={s.calendarCopy}>
            <Text style={s.tileTitle}>Activity calendar</Text>
            <Text style={s.tileDetail}>
              {pending ? `${pending} pending` : "All activities complete"}
            </Text>
          </View>
          <FarmIcon name="chevron" size={15} color={c.forest} />
        </FarmPressable>
        <View style={s.activityActions}>
          <FarmPressable
            accessibilityRole="button"
            onPress={() =>
              router.navigate({
                pathname: "/(home)/activities",
                params: { add: "1" },
              })
            }
            style={[s.activityAction, s.addActivity]}
          >
            <FarmIcon name="plus" size={17} color={c.forest} />
            <Text style={s.activityLabel}>Add activity</Text>
          </FarmPressable>
          <FarmPressable
            accessibilityRole="button"
            onPress={() => router.navigate("/(tabs)/notifications")}
            style={s.activityAction}
          >
            <FarmIcon name="bell" size={16} color={c.forest} />
            <Text style={s.activityLabel}>Farm reminders</Text>
          </FarmPressable>
        </View>
      </View>
    </FarmReveal>
  );
}

const s = StyleSheet.create({
  ledger: {
    flexDirection: "row",
    backgroundColor: c.forest,
    borderRadius: 14,
    overflow: "hidden",
  },
  ledgerCopy: { flex: 1, minWidth: 0, padding: 10, gap: 8 },
  location: { flexDirection: "row", alignItems: "center", gap: 5 },
  locationText: {
    flex: 1,
    color: "#EEF1DC",
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "500",
  },
  metrics: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    borderTopWidth: 1,
    borderTopColor: "#577062",
    paddingTop: 6,
  },
  metric: { flexGrow: 1, flexBasis: 56, gap: 1 },
  metricValue: {
    color: c.white,
    fontSize: 20,
    lineHeight: 24,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  metricLabel: { color: "#E0E8D4", fontSize: 13, lineHeight: 16 },
  ledgerPhoto: { width: "31%", alignSelf: "stretch" },
  ledgerPhotoFade: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: "60%",
  },
  section: { gap: 7 },
  sectionTitle: {
    color: c.forest,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "600",
  },
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  tile: {
    flexBasis: "46%",
    flexGrow: 1,
    minHeight: 81,
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 7,
    gap: 4,
  },
  singleColumn: { flexBasis: "100%" },
  tileTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tileIcon: {
    width: 27,
    height: 27,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  tileCopy: { gap: 1 },
  tileTitle: { color: c.ink, fontSize: 14, lineHeight: 19, fontWeight: "600" },
  tileDetail: { color: c.muted, fontSize: 13, lineHeight: 17 },
  activityModule: {
    borderRadius: 12,
    padding: 7,
    gap: 6,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
  },
  calendar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 47,
    paddingHorizontal: 3,
  },
  calendarIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.sage,
  },
  calendarCopy: { flex: 1, gap: 1 },
  activityActions: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  activityAction: {
    flexDirection: "row",
    flexGrow: 1,
    flexBasis: 126,
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: c.line,
    paddingHorizontal: 8,
    paddingVertical: 5,
    gap: 5,
    minHeight: 44,
  },
  addActivity: { backgroundColor: c.sage, borderColor: c.sage },
  activityLabel: {
    flex: 1,
    color: c.forest,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
  },
});
