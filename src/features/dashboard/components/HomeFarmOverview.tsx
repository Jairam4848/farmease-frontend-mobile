import { Image } from "expo-image";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { type LandParcel } from "@/features/onboarding/flow-model";

import { farmSerif } from "../theme";
import { FarmIcon } from "./FarmIcon";
import { FarmPressable, FarmReveal } from "./FarmMotion";

const harvestArt = require("../../../../assets/images/harvest-sculpture.jpg");
const acreage = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export function HomeFarmOverview({
  parcels,
  onDetails,
}: {
  parcels: readonly LandParcel[];
  onDetails: () => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 320 || fontScale > 1.3;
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
    <FarmReveal className="overflow-hidden rounded-[23px] rounded-br-[12px] bg-[#061D17]">
      <View className={stacked ? "" : "flex-row items-center"}>
        <View className={stacked ? "px-4 pt-3" : "min-w-0 flex-1 py-3 pl-4"}>
          <Text
            accessibilityRole="header"
            className="text-[28px] leading-[30px] tracking-[-0.85px] text-[#FFF8E9]"
            style={{ fontFamily: farmSerif }}
          >
            Farm overview
          </Text>
          <View className="mt-1 flex-row items-start gap-1.5">
            <FarmIcon name="pin" size={13} color="#D8ED91" />
            <Text className="min-w-0 shrink text-[12px] leading-[16px] text-[#C8D7CA]">
              {location ?? "No registered parcels yet"}
            </Text>
          </View>
          <FarmPressable
            accessibilityRole="button"
            onPress={onDetails}
            className="mt-0.5 min-h-[44px] min-w-[44px] max-w-full flex-row items-center gap-2 self-start"
          >
            <Text className="shrink text-[12px] font-semibold leading-[16px] text-[#E3F39D]">
              View farm details
            </Text>
            <View className="h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[#D8ED91]">
              <FarmIcon name="arrow" size={12} color="#12271C" />
            </View>
          </FarmPressable>
        </View>
        <View
          pointerEvents="none"
          className={
            stacked
              ? "relative h-[128px]"
              : "relative h-[140px] w-[43%] max-w-[150px] shrink-0"
          }
        >
          <Image
            source={harvestArt}
            contentFit="contain"
            accessible={false}
            style={StyleSheet.absoluteFill}
          />
        </View>
      </View>
      <View className="flex-row flex-wrap border-t border-[#2C4739] bg-[#10291F] px-1 py-1">
        {metrics.map(({ label, value }, index) => (
          <View
            key={label}
            className={
              stacked
                ? "min-w-[82px] flex-1 flex-row flex-wrap items-baseline justify-center gap-x-1.5 px-1 py-1"
                : `min-w-0 flex-1 flex-row flex-wrap items-baseline justify-center gap-x-1.5 px-1 py-1 ${index ? "border-l border-[#3C5A47]" : ""}`
            }
          >
            <Text className="shrink text-[17px] font-semibold leading-[20px] tabular-nums text-[#F5F9DF]">
              {value}
            </Text>
            <Text className="shrink text-[11px] leading-[15px] text-[#CAD8C8]">
              {label}
            </Text>
          </View>
        ))}
      </View>
    </FarmReveal>
  );
}
