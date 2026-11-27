import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { workspaceStyles } from "@/features/dashboard/components/FarmWorkspaceUI";
import { farmColors as c } from "@/features/dashboard/theme";

import { marketAmount, tomatoTrend } from "../market-content";

export function MarketTrend({
  stacked,
  onPress,
}: {
  stacked: boolean;
  onPress?: () => void;
}) {
  const { chart, changeLabel, firstPrice, latestPrice, photo, sampleCount } =
    tomatoTrend;
  const cardStyle = [s.trend, stacked && s.trendStacked];
  const label = `Tomato sample trend over ${sampleCount} sample points, from ${marketAmount.format(firstPrice)} to ${marketAmount.format(latestPrice)} per kilogram, ${changeLabel}.`;
  const trendContents = (
    <>
      <View style={s.trendProduct}>
        <Image
          source={photo}
          contentFit="cover"
          accessible={false}
          style={s.trendPhoto}
        />
        <View style={s.trendCopy}>
          <Text style={s.listingName}>Tomato</Text>
          <Text style={s.listingPrice}>
            {marketAmount.format(latestPrice)} / kg
          </Text>
          <Text style={s.trendChange}>{changeLabel}</Text>
        </View>
      </View>
      <View style={[s.chart, stacked && s.chartStacked]}>
        <Image
          source={chart}
          style={s.chartImage}
          contentFit="fill"
          accessible={false}
        />
        <Text style={s.chartLabel}>Illustrative trend</Text>
      </View>
    </>
  );

  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Opens sample market prices"
      onPress={onPress}
      style={({ pressed }) => [cardStyle, pressed && workspaceStyles.pressed]}
    >
      {trendContents}
    </Pressable>
  ) : (
    <View accessible accessibilityLabel={label} style={cardStyle}>
      {trendContents}
    </View>
  );
}

const s = StyleSheet.create({
  listingName: { color: c.ink, fontSize: 13, fontWeight: "600" },
  listingPrice: {
    color: c.forest,
    fontSize: 13,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  trend: {
    minHeight: 82,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 9,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
  },
  trendStacked: { flexDirection: "column", alignItems: "stretch" },
  trendProduct: { flexDirection: "row", alignItems: "center", gap: 6 },
  trendPhoto: {
    height: 45,
    width: 47,
    borderRadius: 9,
    backgroundColor: c.sage,
  },
  trendCopy: { gap: 2 },
  trendChange: {
    alignSelf: "flex-start",
    borderRadius: 5,
    paddingHorizontal: 4,
    color: c.forest,
    backgroundColor: c.sage,
    fontSize: 10,
    fontWeight: "700",
  },
  chart: {
    flex: 1,
    borderLeftWidth: 1,
    borderColor: c.line,
    paddingLeft: 8,
    gap: 1,
  },
  chartStacked: {
    borderLeftWidth: 0,
    borderTopWidth: 1,
    paddingLeft: 0,
    paddingTop: 7,
  },
  chartImage: { width: "100%", height: 43 },
  chartLabel: {
    color: c.ink,
    textAlign: "right",
    fontSize: 10,
    fontWeight: "500",
  },
});
