import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { type LandParcel } from "@/features/onboarding/flow-model";

import { farmColors as c, farmSerif } from "../theme";
import { FarmIcon } from "./FarmIcon";
import { FarmPressable, FarmReveal } from "./FarmMotion";

const farmPhoto = require("../../../../assets/images/home/maize-field.jpg");
const acreage = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const pine = "#152E25";

export function HomeFarmOverview({
  parcels,
  onDetails,
}: {
  parcels: readonly LandParcel[];
  onDetails: () => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 320 || fontScale > 1.2;
  const locations = [...new Set(parcels.map((parcel) => parcel.location))];
  const distinctCrops = new Set(
    parcels.map((parcel) => parcel.crop.toLowerCase()),
  );
  const acres = parcels.reduce((total, parcel) => total + parcel.acres, 0);
  const metrics = [
    {
      label: parcels.length === 1 ? "Parcel" : "Parcels",
      value: parcels.length,
    },
    { label: acres === 1 ? "Acre" : "Acres", value: acreage.format(acres) },
    {
      label: distinctCrops.size === 1 ? "Crop" : "Crops",
      value: distinctCrops.size,
    },
  ];
  const location =
    locations.length > 1
      ? `${locations[0]} · +${locations.length - 1} more`
      : locations[0];

  return (
    <FarmReveal>
      <View className="overflow-hidden rounded-[22px]" style={s.hero}>
        <View className={stacked ? "relative" : "relative min-h-[178px]"}>
          <View
            pointerEvents="none"
            className={
              stacked ? "relative h-[96px]" : "absolute inset-y-0 right-0 w-[68%]"
            }
          >
            <Image
              source={farmPhoto}
              contentFit="cover"
              contentPosition={{ top: "12%", left: "90%" }}
              accessible={false}
              style={StyleSheet.absoluteFill}
            />
          </View>
          <LinearGradient
            pointerEvents="none"
            colors={
              stacked
                ? ["#152E2500", pine]
                : [pine, pine, "#152E25C2", "#152E2500"]
            }
            locations={stacked ? [0.45, 1] : [0, 0.43, 0.62, 0.81]}
            start={stacked ? { x: 0.5, y: 0 } : { x: 0, y: 0.5 }}
            end={stacked ? { x: 0.5, y: 1 } : { x: 1, y: 0.5 }}
            style={stacked ? s.stackedShade : StyleSheet.absoluteFill}
          />
          <View
            className={
              stacked
                ? "justify-center px-4 pb-6"
                : "min-h-[178px] w-[61%] max-w-[286px] justify-center pb-7 pl-4 pt-3.5"
            }
          >
            <Text
              accessibilityRole="header"
              className="text-[30px] leading-[32px] tracking-[-0.85px] text-farm-surface"
              style={s.serif}
            >
              Your farm overview
            </Text>
            <View className="mt-1.5 flex-row items-start gap-1.5">
              <FarmIcon name="pin" size={14} color={c.lime} />
              <Text className="min-w-0 shrink text-[13px] leading-[17px] text-farm-surface">
                {location ?? "No registered parcels yet"}
              </Text>
            </View>
            <FarmPressable
              accessibilityRole="button"
              onPress={onDetails}
              style={s.action}
            >
              <Text className="shrink text-[12px] font-semibold text-farm-forest">
                View farm details
              </Text>
              <FarmIcon name="arrow" size={14} color={c.forest} />
            </FarmPressable>
          </View>
        </View>
        <View className="-mt-3 mx-2.5 mb-2.5 flex-row flex-wrap items-stretch rounded-[12px] bg-farm-surface px-1 py-2">
          {metrics.map(({ label, value }, index) => (
            <View
              key={label}
              className={
                stacked
                  ? "min-w-[82px] flex-1 flex-row flex-wrap items-baseline justify-center gap-x-1 px-1 py-1"
                  : `min-w-0 flex-1 flex-row flex-wrap items-baseline justify-center gap-x-1 px-1 py-1 ${index < metrics.length - 1 ? "border-r border-farm-line" : ""}`
              }
            >
              <Text className="shrink text-[17px] font-semibold tabular-nums text-farm-forest">
                {value}
              </Text>
              <Text className="shrink text-[12px] text-farm-muted">{label}</Text>
            </View>
          ))}
        </View>
      </View>
    </FarmReveal>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: pine },
  serif: { fontFamily: farmSerif },
  stackedShade: { position: "absolute", top: 0, left: 0, right: 0, height: 96 },
  action: {
    minHeight: 44,
    marginTop: 8,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: c.lime,
    gap: 6,
    maxWidth: "100%",
  },
});
