import { Image } from "expo-image";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import {
  FarmIcon,
  type FarmIconName,
} from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import { farmColors as c, farmSerif } from "@/features/dashboard/theme";

import { illustratedCategories, marketSellerPhoto } from "../market-content";
import { categoryGap } from "../market-styles";

export function MarketSectionHeading({
  title,
  icon,
  action,
  onAction,
}: {
  title: string;
  icon: FarmIconName;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={s.heading}>
      <View style={s.headingCopy}>
        <FarmIcon name={icon} size={18} color={c.clay} />
        <Text accessibilityRole="header" style={s.headingTitle}>
          {title}
        </Text>
      </View>
      {action && onAction && (
        <FarmPressable
          accessibilityRole="button"
          accessibilityLabel={`${action}, ${title}`}
          onPress={onAction}
          style={s.headingAction}
        >
          <Text style={s.headingActionLabel}>{action}</Text>
          <FarmIcon name="forward" size={15} color={c.forest} />
        </FarmPressable>
      )}
    </View>
  );
}

export function SellerBanner({
  expanded,
  onCreate,
}: {
  expanded: boolean;
  onCreate: () => void;
}) {
  return (
    <View style={[s.banner, expanded && s.bannerStacked]}>
      <View style={s.bannerCopy}>
        <Text accessibilityRole="header" style={s.bannerTitle}>
          Sell your harvest
        </Text>
        <Text style={s.bannerDetail}>
          Share what you grow and set your asking price.
        </Text>
        <FarmPressable
          accessibilityRole="button"
          onPress={onCreate}
          style={s.sellAction}
        >
          <FarmIcon name="plus" size={17} color={c.forest} />
          <Text style={s.sellLabel}>List produce</Text>
        </FarmPressable>
      </View>
      <Image
        source={marketSellerPhoto}
        contentFit="cover"
        contentPosition={expanded ? "right" : { right: "12%", top: "35%" }}
        accessible={false}
        style={expanded ? s.stackedPhoto : s.bannerPhoto}
      />
    </View>
  );
}

export function MarketCategoryTiles({
  width,
  selected,
  onSelect,
  onMore,
}: {
  width: number;
  selected: string;
  onSelect: (category: string) => void;
  onMore: () => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={s.categoryTrack}
    >
      {illustratedCategories.map(({ name, photo, tone }) => {
        const active = name === selected;
        return (
          <FarmPressable
            key={name}
            accessibilityRole="button"
            aria-pressed={active}
            onPress={() => onSelect(name)}
            style={[
              s.category,
              { width, backgroundColor: tone },
              active && s.categorySelected,
            ]}
          >
            <Image
              source={photo}
              contentFit="cover"
              accessible={false}
              style={s.categoryPhoto}
            />
            <Text style={[s.categoryLabel, active && s.categoryLabelSelected]}>
              {name}
            </Text>
          </FarmPressable>
        );
      })}
      <FarmPressable
        accessibilityRole="button"
        accessibilityLabel="More categories"
        onPress={onMore}
        style={[s.category, { width, backgroundColor: c.peach }]}
      >
        <View style={s.moreIcon}>
          <FarmIcon name="services" color={c.clay} size={25} />
        </View>
        <Text style={s.categoryLabel}>More</Text>
      </FarmPressable>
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
        <FarmIcon name="truck" size={24} color={c.clay} />
      </View>
      <View style={s.transportCopy}>
        <Text style={s.transportTitle}>Move your produce</Text>
        <Text style={s.transportMeta}>
          Plan a pickup with a demo transport enquiry.
        </Text>
      </View>
      <FarmIcon name="forward" size={18} color={c.clay} />
    </FarmPressable>
  );
}

const s = StyleSheet.create({
  heading: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "space-between",
  },
  headingCopy: { flex: 1, flexDirection: "row", alignItems: "center", gap: 9 },
  headingTitle: {
    flexShrink: 1,
    fontFamily: farmSerif,
    fontSize: 24,
    color: c.ink,
  },
  headingAction: {
    minHeight: 44,
    maxWidth: "46%",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  headingActionLabel: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: "700",
    color: c.forest,
  },
  banner: {
    minHeight: 232,
    flexDirection: "row",
    overflow: "hidden",
    borderRadius: 22,
    borderTopRightRadius: 56,
    backgroundColor: "#763C28",
  },
  bannerStacked: { flexDirection: "column-reverse", borderTopRightRadius: 30 },
  bannerCopy: {
    flex: 1,
    minWidth: 0,
    padding: 17,
    alignItems: "flex-start",
    justifyContent: "center",
    gap: 9,
  },
  bannerPhoto: { width: "44%", alignSelf: "stretch", backgroundColor: c.clay },
  stackedPhoto: { width: "100%", height: 140, backgroundColor: c.clay },
  bannerTitle: {
    color: "#FFF6E2",
    fontFamily: farmSerif,
    fontSize: 36,
    letterSpacing: -1.2,
  },
  bannerDetail: { color: "#FFEDD7", fontSize: 14, lineHeight: 20 },
  sellAction: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: "#F7DFAB",
  },
  sellLabel: {
    flexShrink: 1,
    color: c.forest,
    fontSize: 14,
    fontWeight: "700",
  },
  categoryTrack: { gap: categoryGap, paddingVertical: 3 },
  category: {
    minHeight: 104,
    padding: 4,
    paddingBottom: 8,
    gap: 6,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: c.line,
  },
  categorySelected: { borderColor: c.forest, backgroundColor: c.forest },
  categoryPhoto: {
    width: "100%",
    height: 63,
    borderRadius: 10,
    backgroundColor: c.white,
  },
  categoryLabel: {
    color: c.ink,
    textAlign: "center",
    fontSize: 13,
    fontWeight: "700",
  },
  categoryLabelSelected: { color: c.white },
  moreIcon: { height: 63, alignItems: "center", justifyContent: "center" },
  transport: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 15,
    minHeight: 68,
    borderRadius: 16,
    backgroundColor: c.peach,
  },
  transportIcon: {
    width: 45,
    height: 45,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: c.white,
  },
  transportCopy: { flex: 1, gap: 3 },
  transportTitle: { color: c.ink, fontSize: 16, fontWeight: "700" },
  transportMeta: { color: c.ink, fontSize: 13, lineHeight: 19 },
});
