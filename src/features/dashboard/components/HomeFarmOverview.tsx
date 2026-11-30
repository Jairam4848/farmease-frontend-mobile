import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { type LandParcel } from "@/features/onboarding/flow-model";

import { farmColors as c, farmSerif } from "../theme";
import { FarmIcon } from "./FarmIcon";
import { FarmPressable, FarmReveal } from "./FarmMotion";

const farmPhoto = require("../../../../assets/images/home/maize-field.jpg");
const acreage = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export function HomeFarmOverview({
  parcels,
  onDetails,
}: {
  parcels: readonly LandParcel[];
  onDetails: () => void;
}) {
  const locations = [...new Set(parcels.map((parcel) => parcel.location))];
  const distinctCrops = new Set(
    parcels.map((parcel) => parcel.crop.toLowerCase()),
  );
  const acres = parcels.reduce((total, parcel) => total + parcel.acres, 0);
  const metrics = [
    { label: "Parcels", value: parcels.length },
    { label: "Acres", value: acreage.format(acres) },
    { label: "Crops", value: distinctCrops.size },
  ];
  const location =
    locations.length > 1
      ? `${locations[0]} · +${locations.length - 1} more`
      : locations[0];

  return (
    <FarmReveal style={s.hero}>
      <Image
        source={farmPhoto}
        contentFit="cover"
        contentPosition="center"
        accessible={false}
        style={s.photo}
      />
      <View style={s.copy}>
        <Text accessibilityRole="header" style={s.title}>
          Your farm overview
        </Text>
        {location ? (
          <View style={s.location}>
            <FarmIcon name="pin" size={16} color={c.lime} />
            <Text style={s.locationLabel}>{location}</Text>
          </View>
        ) : (
          <Text style={s.locationLabel}>No registered parcels yet</Text>
        )}
        <View style={s.metrics}>
          {metrics.map((metric) => (
            <View key={metric.label} style={s.metric}>
              <Text style={s.metricValue}>{metric.value}</Text>
              <Text style={s.metricLabel}>{metric.label}</Text>
            </View>
          ))}
        </View>
        <FarmPressable
          accessibilityRole="button"
          onPress={onDetails}
          style={s.action}
        >
          <Text style={s.actionLabel}>View farm details</Text>
          <FarmIcon name="arrow" size={16} color={c.forest} />
        </FarmPressable>
      </View>
    </FarmReveal>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: c.forest, borderRadius: 23, overflow: "hidden" },
  photo: { width: "100%", aspectRatio: 3.1, backgroundColor: c.sage },
  copy: { padding: 17, gap: 8 },
  title: {
    color: c.white,
    fontFamily: farmSerif,
    fontSize: 32,
    letterSpacing: -0.9,
  },
  location: { flexDirection: "row", alignItems: "center", gap: 6 },
  locationLabel: {
    flexShrink: 1,
    color: "#EDF0D8",
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },
  metrics: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginVertical: 3,
  },
  metric: {
    flexGrow: 1,
    flexBasis: 76,
    padding: 9,
    gap: 1,
    borderRadius: 9,
    backgroundColor: "#395645",
  },
  metricValue: {
    color: c.white,
    fontSize: 21,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  metricLabel: {
    color: "#EDF0D8",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
  },
  action: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: c.lime,
    maxWidth: "100%",
  },
  actionLabel: {
    color: c.forest,
    fontSize: 14,
    fontWeight: "700",
    flexShrink: 1,
  },
});
