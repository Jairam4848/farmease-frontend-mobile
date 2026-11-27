import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { workspaceStyles } from "@/features/dashboard/components/FarmWorkspaceUI";
import { farmColors as c } from "@/features/dashboard/theme";
import { type Listing } from "@/features/dashboard/demo-store";

import { listingPhoto, marketAmount, marketQuantity } from "../market-content";

export function MarketListingCard({
  listing,
  width,
  onPress,
}: {
  listing: Listing;
  width: number;
  onPress: () => void;
}) {
  const photo = listingPhoto(listing);
  const askingPrice = marketAmount.format(listing.price);
  const quantity = marketQuantity.format(listing.quantity);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${listing.name}, ${askingPrice} per quintal, ${quantity} tonnes`}
      accessibilityHint="Opens the listing details"
      onPress={onPress}
      style={({ pressed }) => [
        s.listing,
        { width },
        pressed && workspaceStyles.pressed,
      ]}
    >
      {photo ? (
        <Image
          source={photo}
          style={s.listingPhoto}
          contentFit="cover"
          accessible={false}
        />
      ) : (
        <View style={[s.listingPhoto, s.placeholder]}>
          <FarmIcon name="sprout" size={26} color={c.forest} />
        </View>
      )}
      <View style={s.listingCopy}>
        <Text style={s.listingName}>{listing.name}</Text>
        <Text style={s.listingPrice}>
          {askingPrice} <Text style={s.unit}>/ quintal</Text>
        </Text>
        <Text style={s.listingMeta}>
          {quantity} t · {listing.category}
        </Text>
        <View style={s.listingAction}>
          <Text style={s.listingActionLabel}>View listing</Text>
          <FarmIcon name="chevron" size={12} color={c.forest} />
        </View>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  listing: {
    overflow: "hidden",
    backgroundColor: c.white,
    borderColor: c.line,
    borderWidth: 1,
    borderRadius: 15,
  },
  listingPhoto: { width: "100%", aspectRatio: 1.65, backgroundColor: c.sage },
  placeholder: { justifyContent: "center", alignItems: "center" },
  listingCopy: { flex: 1, padding: 7, gap: 4 },
  listingName: { color: c.ink, fontSize: 13, fontWeight: "600" },
  listingPrice: {
    color: c.forest,
    fontSize: 13,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  unit: { color: c.ink, fontSize: 10, fontWeight: "500" },
  listingMeta: { color: c.ink, fontSize: 10 },
  listingAction: {
    minHeight: 29,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 2,
    marginTop: "auto",
    paddingTop: 4,
  },
  listingActionLabel: {
    flexShrink: 1,
    color: c.forest,
    fontSize: 11,
    fontWeight: "600",
  },
});
