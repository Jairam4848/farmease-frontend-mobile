import { Image } from "expo-image";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import {
  FarmIcon,
  type FarmIconName,
} from "@/features/dashboard/components/FarmIcon";
import { workspaceStyles } from "@/features/dashboard/components/FarmWorkspaceUI";
import { farmColors as c } from "@/features/dashboard/theme";

import { illustratedCategories, marketSellerPhoto } from "../market-content";
import { categoryGap } from "../market-styles";

const bannerFade = {
  uri: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><defs><linearGradient id="fade"><stop stop-color="${c.white}" stop-opacity=".96"/><stop offset=".7" stop-color="${c.white}" stop-opacity=".84"/><stop offset="1" stop-color="${c.white}" stop-opacity="0"/></linearGradient></defs><rect width="200" height="100" fill="url(#fade)"/></svg>`,
  )}`,
};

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
      <FarmIcon name={icon} size={17} color={c.forest} />
      <Text accessibilityRole="header" style={s.headingTitle}>
        {title}
      </Text>
      {action && onAction && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${action}, ${title}`}
          onPress={onAction}
          style={({ pressed }) => [
            s.headingAction,
            pressed && workspaceStyles.pressed,
          ]}
        >
          <Text style={s.headingActionLabel}>{action}</Text>
          <FarmIcon name="forward" size={14} color={c.forest} />
        </Pressable>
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
    <View style={s.banner}>
      <Image
        source={marketSellerPhoto}
        contentFit="cover"
        contentPosition="right"
        accessible={false}
        style={expanded ? s.bannerPhotoExpanded : StyleSheet.absoluteFill}
      />
      {!expanded && (
        <Image
          source={bannerFade}
          contentFit="fill"
          accessible={false}
          style={s.bannerFade}
        />
      )}
      <View style={[s.bannerCopy, expanded && s.bannerCopyExpanded]}>
        <Text accessibilityRole="header" style={s.bannerTitle}>
          Sell your harvest
        </Text>
        <Text style={s.bannerDetail}>Set your own asking price.</Text>
        <Pressable
          accessibilityRole="button"
          onPress={onCreate}
          style={({ pressed }) => [
            s.sellAction,
            pressed && workspaceStyles.pressed,
          ]}
        >
          <Text style={s.sellLabel}>List your produce</Text>
          <FarmIcon name="forward" size={15} color={c.white} />
        </Pressable>
      </View>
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
          <Pressable
            key={name}
            accessibilityRole="button"
            aria-pressed={active}
            onPress={() => onSelect(name)}
            style={({ pressed }) => [
              s.category,
              { width, backgroundColor: tone },
              active && s.categorySelected,
              pressed && workspaceStyles.pressed,
            ]}
          >
            <Image
              source={photo}
              contentFit="cover"
              accessible={false}
              style={s.categoryPhoto}
            />
            <Text style={s.categoryLabel}>{name}</Text>
          </Pressable>
        );
      })}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="More categories"
        onPress={onMore}
        style={({ pressed }) => [
          s.category,
          { width, backgroundColor: c.peach },
          pressed && workspaceStyles.pressed,
        ]}
      >
        <View style={s.moreIcon}>
          <FarmIcon name="services" color={c.clay} size={21} />
        </View>
        <Text style={s.categoryLabel}>More</Text>
      </Pressable>
    </ScrollView>
  );
}

export function MarketTransport({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [s.transport, pressed && workspaceStyles.pressed]}
    >
      <FarmIcon name="truck" size={23} color={c.clay} />
      <View style={s.transportCopy}>
        <Text style={s.listingName}>Arrange farm transport</Text>
        <Text style={s.listingMeta}>Send a demo transport enquiry.</Text>
      </View>
      <FarmIcon name="forward" size={18} color={c.clay} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  heading: {
    minHeight: 29,
    flexDirection: "row",
    gap: 7,
    alignItems: "center",
  },
  headingTitle: { flex: 1, fontSize: 16, fontWeight: "700", color: c.ink },
  headingAction: {
    minHeight: 44,
    maxWidth: "48%",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  headingActionLabel: {
    flexShrink: 1,
    fontSize: 12,
    fontWeight: "600",
    color: c.forest,
  },
  banner: {
    minHeight: 165,
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: 18,
    backgroundColor: c.white,
  },
  bannerFade: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: "73%",
  },
  bannerPhotoExpanded: { width: "100%", height: 120 },
  bannerCopy: { width: "60%", padding: 14, alignItems: "flex-start", gap: 6 },
  bannerCopyExpanded: { width: "100%" },
  bannerTitle: {
    color: c.ink,
    fontSize: 21,
    fontWeight: "700",
    letterSpacing: -0.25,
  },
  bannerDetail: { color: c.ink, fontSize: 12, fontWeight: "500" },
  sellAction: {
    minHeight: 44,
    alignItems: "center",
    flexDirection: "row",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 13,
    marginTop: 2,
    backgroundColor: c.clay,
  },
  sellLabel: { flexShrink: 1, color: c.white, fontSize: 12, fontWeight: "600" },
  categoryTrack: { gap: categoryGap },
  category: {
    minHeight: 74,
    padding: 3,
    paddingBottom: 5,
    gap: 4,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: c.line,
  },
  categorySelected: { borderColor: c.forest, backgroundColor: c.sage },
  categoryPhoto: {
    width: "100%",
    height: 44,
    borderRadius: 8,
    backgroundColor: c.white,
  },
  categoryLabel: {
    color: c.ink,
    textAlign: "center",
    fontSize: 10,
    fontWeight: "600",
  },
  moreIcon: { height: 44, alignItems: "center", justifyContent: "center" },
  listingName: { color: c.ink, fontSize: 13, fontWeight: "600" },
  listingMeta: { color: c.ink, fontSize: 11 },
  transport: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 11,
    minHeight: 56,
    borderRadius: 15,
    backgroundColor: c.peach,
  },
  transportCopy: { flex: 1, gap: 2 },
});
