import { Image } from "expo-image";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import {
  FarmIcon,
  type FarmIconName,
} from "@/features/dashboard/components/FarmIcon";
import { workspaceStyles } from "@/features/dashboard/components/FarmWorkspaceUI";
import { farmColors as c } from "@/features/dashboard/theme";

import { illustratedCategories, marketSellerPhoto } from "../market-content";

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
      <FarmIcon name={icon} size={19} color={c.clay} />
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
          <FarmIcon name="forward" size={15} color={c.clay} />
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
        style={StyleSheet.absoluteFill}
      />
      <Image
        source={bannerFade}
        contentFit="fill"
        accessible={false}
        style={[s.bannerFade, expanded && s.bannerFadeExpanded]}
      />
      <View style={[s.bannerCopy, expanded && s.bannerCopyExpanded]}>
        <Text accessibilityRole="header" style={s.bannerTitle}>
          Sell your{"\n"}farm produce{"\n"}
          <Text style={s.bannerAccent}>directly</Text>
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
    gap: 6,
    alignItems: "center",
  },
  headingTitle: { flex: 1, fontSize: 15, fontWeight: "700", color: c.ink },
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
    fontWeight: "700",
    color: c.clay,
  },
  banner: {
    minHeight: 170,
    justifyContent: "center",
    overflow: "hidden",
    borderRadius: 17,
    backgroundColor: c.peach,
  },
  bannerFade: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: "69%",
  },
  bannerFadeExpanded: { width: "100%" },
  bannerCopy: { width: "56%", padding: 12, alignItems: "flex-start", gap: 5 },
  bannerCopyExpanded: { width: "80%" },
  bannerTitle: {
    color: c.ink,
    fontSize: 23,
    fontWeight: "800",
    letterSpacing: -0.55,
  },
  bannerAccent: { color: c.clay },
  bannerDetail: { color: c.ink, fontSize: 12, fontWeight: "500" },
  sellAction: {
    minHeight: 44,
    alignItems: "center",
    flexDirection: "row",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 13,
    marginTop: 2,
    backgroundColor: c.clay,
  },
  sellLabel: { flexShrink: 1, color: c.white, fontSize: 12, fontWeight: "700" },
  categoryTrack: { gap: 5 },
  category: {
    minHeight: 69,
    padding: 2,
    gap: 2,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: c.line,
  },
  categorySelected: { borderColor: c.forest, backgroundColor: c.sage },
  categoryPhoto: {
    width: "100%",
    height: 42,
    borderRadius: 8,
    backgroundColor: c.white,
  },
  categoryLabel: {
    color: c.ink,
    textAlign: "center",
    fontSize: 9,
    fontWeight: "700",
  },
  moreIcon: { height: 42, alignItems: "center", justifyContent: "center" },
  listingName: { color: c.ink, fontSize: 13, fontWeight: "700" },
  listingMeta: { color: c.ink, fontSize: 10 },
  transport: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 8,
    minHeight: 52,
    borderRadius: 13,
    backgroundColor: c.peach,
  },
  transportCopy: { flex: 1, gap: 2 },
});
