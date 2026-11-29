import { Image } from "expo-image";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import { farmColors as c, farmSerif } from "@/features/dashboard/theme";

import { marketCoverPhoto } from "../market-content";
import { marketColors as m } from "../market-styles";

export function MarketMasthead({
  inventoryCount,
  savedCount,
  compact,
  onCreate,
  onShortlist,
}: {
  inventoryCount: number;
  savedCount: number;
  compact: boolean;
  onCreate: () => void;
  onShortlist: () => void;
}) {
  return (
    <View style={s.masthead}>
      <View style={s.mastheadTop}>
        <View style={s.mastheadCopy}>
          <Text accessibilityRole="header" style={s.mastheadTitle}>
            Produce market
          </Text>
          <Text style={s.mastheadSubtitle}>
            {inventoryCount} demo{" "}
            {inventoryCount === 1 ? "listing" : "listings"}
          </Text>
        </View>
        {!compact && (
          <Image
            source={marketCoverPhoto}
            contentFit="fill"
            contentPosition={{ left: "50%", top: "87%" }}
            style={s.cover}
            accessible={false}
          />
        )}
      </View>
      <View style={s.mastheadActions}>
        <FarmPressable
          accessibilityRole="button"
          onPress={onCreate}
          style={s.create}
        >
          <FarmIcon name="plus" size={17} color={m.ink} />
          <Text style={s.createLabel}>List produce</Text>
        </FarmPressable>
        <FarmPressable
          accessibilityRole="button"
          accessibilityLabel={`Produce shortlist, ${savedCount} saved`}
          onPress={onShortlist}
          style={s.shortlist}
        >
          <FarmIcon name="bookmark" size={17} color={m.marigold} />
          <Text style={s.shortlistLabel}>Shortlist</Text>
          <Text style={s.count}>{savedCount}</Text>
        </FarmPressable>
      </View>
    </View>
  );
}

export function MarketSectionHeading({
  title,
  detail,
  action,
  onAction,
}: {
  title: string;
  detail?: string;
  action: string;
  onAction: () => void;
}) {
  return (
    <View style={s.heading}>
      <View style={s.headingCopy}>
        <Text accessibilityRole="header" style={s.headingTitle}>
          {title}
        </Text>
        {detail && <Text style={s.headingDetail}>{detail}</Text>}
      </View>
      <FarmPressable
        accessibilityRole="button"
        accessibilityLabel={`${action}, ${title}`}
        onPress={onAction}
        style={s.headingAction}
      >
        <Text style={s.headingActionLabel}>{action}</Text>
        <FarmIcon name="forward" size={16} color={m.ink} />
      </FarmPressable>
    </View>
  );
}

export function MarketCategoryRail({
  categories,
  selected,
  onSelect,
}: {
  categories: readonly string[];
  selected: string;
  onSelect: (category: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={s.categoryTrack}
    >
      {categories.map((name) => {
        const active = name === selected;
        return (
          <FarmPressable
            key={name}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(name)}
            style={[s.category, active && s.categorySelected]}
          >
            <Text style={[s.categoryLabel, active && s.categoryLabelSelected]}>
              {name}
            </Text>
          </FarmPressable>
        );
      })}
    </ScrollView>
  );
}

export function MarketTransport({ onPress }: { onPress: () => void }) {
  return (
    <FarmPressable
      accessibilityRole="button"
      onPress={onPress}
      style={s.transport}
    >
      <View style={s.transportIcon}>
        <FarmIcon name="truck" size={23} color={m.ink} />
      </View>
      <View style={s.transportCopy}>
        <Text style={s.transportTitle}>Arrange a pickup</Text>
        <Text style={s.transportMeta}>Plan transport for a produce lot.</Text>
      </View>
      <FarmIcon name="forward" size={18} color={m.ink} />
    </FarmPressable>
  );
}

const s = StyleSheet.create({
  masthead: {
    backgroundColor: m.ink,
    borderRadius: 12,
    padding: 13,
    gap: 8,
  },
  mastheadTop: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 9,
  },
  mastheadCopy: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
    paddingLeft: 2,
  },
  mastheadTitle: {
    color: m.cream,
    fontFamily: farmSerif,
    fontSize: 28,
    lineHeight: 39,
    letterSpacing: -1.0,
  },
  mastheadSubtitle: {
    color: "#D4E2C8",
    fontSize: 14,
    fontWeight: "400",
    fontVariant: ["tabular-nums"],
  },
  cover: {
    width: "37%",
    minHeight: 60,
    borderRadius: 10,
    backgroundColor: "#314D46",
  },
  mastheadActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    borderTopWidth: 1,
    borderColor: "#39524D",
    paddingTop: 9,
  },
  create: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    maxWidth: "100%",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: m.marigold,
  },
  createLabel: { flexShrink: 1, color: m.ink, fontSize: 14, fontWeight: "600" },
  shortlist: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    maxWidth: "100%",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderColor: "#59726A",
    borderWidth: 1,
    borderRadius: 6,
  },
  shortlistLabel: {
    color: m.cream,
    fontSize: 14,
    fontWeight: "600",
    flexShrink: 1,
  },
  count: {
    minWidth: 23,
    color: m.cream,
    backgroundColor: "#35554C",
    borderRadius: 5,
    textAlign: "center",
    paddingVertical: 2,
    paddingHorizontal: 4,
    fontSize: 12,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    justifyContent: "space-between",
  },
  headingCopy: { flex: 1, gap: 1 },
  headingTitle: {
    fontFamily: farmSerif,
    fontSize: 27,
    letterSpacing: -0.65,
    color: m.ink,
  },
  headingDetail: { color: c.muted, fontSize: 12 },
  headingAction: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    maxWidth: "48%",
  },
  headingActionLabel: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: "700",
    color: m.ink,
  },
  categoryTrack: {
    gap: 7,
    alignItems: "center",
    paddingVertical: 2,
    paddingRight: 3,
  },
  category: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: c.white,
    borderWidth: 1,
    borderColor: c.line,
  },
  categorySelected: { backgroundColor: m.ink, borderColor: m.ink },
  categoryLabel: { color: m.ink, fontSize: 14, fontWeight: "600" },
  categoryLabelSelected: { color: m.cream, fontWeight: "700" },
  transport: {
    minHeight: 63,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 13,
    backgroundColor: m.sage,
  },
  transportIcon: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: m.cream,
  },
  transportCopy: { flex: 1, gap: 2 },
  transportTitle: { color: m.ink, fontSize: 16, fontWeight: "700" },
  transportMeta: { color: m.ink, fontSize: 13, lineHeight: 18 },
});
