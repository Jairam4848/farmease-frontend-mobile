import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import { farmColors as c, farmSerif } from "@/features/dashboard/theme";

import { marketAmount, tomatoTrend } from "../market-content";
import { marketColors as m } from "../market-styles";

const { chart, changeLabel, firstPrice, latestPrice, sampleCount } =
  tomatoTrend;
const firstQuote = marketAmount.format(firstPrice);
const latestQuote = marketAmount.format(latestPrice);

export function MarketPriceRibbon({ onPress }: { onPress: () => void }) {
  return (
    <FarmPressable
      accessibilityRole="button"
      accessibilityLabel={`Price watch. Tomato sample price, ${latestQuote} per kilogram, ${changeLabel} across ${sampleCount} sample quotes.`}
      accessibilityHint="Opens sample market prices"
      onPress={onPress}
      style={s.ribbon}
    >
      <View style={s.ribbonSymbol}>
        <FarmIcon name="trend" size={20} color={m.ink} />
      </View>
      <View style={s.ribbonCopy}>
        <Text style={s.ribbonTitle}>Price watch</Text>
        <Text style={s.ribbonMeta}>Tomato sample · {latestQuote}/kg</Text>
      </View>
      <Image
        source={chart}
        style={s.ribbonChart}
        contentFit="fill"
        accessible={false}
      />
      <FarmIcon name="chevron" size={17} color={m.ink} />
    </FarmPressable>
  );
}

export function MarketTrend({ stacked }: { stacked: boolean }) {
  return (
    <View style={s.trend}>
      <View style={s.trendHeader}>
        <View style={s.trendLabel}>
          <Text accessibilityRole="header" style={s.trendTitle}>
            Tomato
          </Text>
          <Text style={s.trendMeta}>{sampleCount} sample quotes · per kg</Text>
        </View>
        <Text style={s.trendChange}>{changeLabel}</Text>
      </View>
      <Image
        source={chart}
        style={s.chartImage}
        contentFit="fill"
        accessible={false}
      />
      <View style={[s.chartQuotes, stacked && s.chartQuotesStacked]}>
        <View style={s.chartQuote}>
          <Text style={s.trendMeta}>First quote</Text>
          <Text style={s.quoteAmount}>{firstQuote}</Text>
        </View>
        <View style={[s.chartQuote, !stacked && s.lastQuote]}>
          <Text style={s.trendMeta}>Latest sample</Text>
          <Text style={s.quoteAmount}>{latestQuote}</Text>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  ribbon: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    minHeight: 65,
    padding: 10,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 13,
    backgroundColor: m.cream,
  },
  ribbonSymbol: {
    width: 39,
    height: 39,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: m.marigold,
  },
  ribbonCopy: { flex: 1, minWidth: 0, gap: 3 },
  ribbonTitle: { fontSize: 15, fontWeight: "800", color: m.ink },
  ribbonMeta: { fontSize: 12, lineHeight: 17, color: c.muted },
  ribbonChart: { width: "22%", maxWidth: 94, height: 31 },
  trend: {
    backgroundColor: m.cream,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 15,
    padding: 13,
    gap: 13,
  },
  trendHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    justifyContent: "space-between",
  },
  trendLabel: { flex: 1, gap: 4 },
  trendTitle: { color: m.ink, fontFamily: farmSerif, fontSize: 25 },
  trendMeta: { color: c.muted, fontSize: 13, lineHeight: 18 },
  trendChange: {
    color: m.ink,
    backgroundColor: m.sage,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
    fontSize: 13,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  chartImage: { width: "100%", height: 91 },
  chartQuotes: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  chartQuotesStacked: { flexDirection: "column" },
  chartQuote: { gap: 3 },
  lastQuote: { alignItems: "flex-end" },
  quoteAmount: {
    color: m.ink,
    fontSize: 19,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
});
