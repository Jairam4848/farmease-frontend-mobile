import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import { type Listing } from "@/features/dashboard/demo-store";
import { farmColors as c } from "@/features/dashboard/theme";

import { listingPhoto, marketAmount, marketQuantity } from "../market-content";

export function MarketListingCard({
  listing,
  onPress,
}: {
  listing: Listing;
  onPress: () => void;
}) {
  const photo = listingPhoto(listing);
  const askingPrice = marketAmount.format(listing.price);
  const quantity = marketQuantity.format(listing.quantity);

  return (
    <FarmPressable
      accessibilityRole="button"
      accessibilityLabel={`${listing.name}, ${askingPrice} per quintal, ${quantity} tonnes`}
      accessibilityHint="Opens the listing details"
      onPress={onPress}
      style={s.listing}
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
          <FarmIcon name="sprout" size={34} color={c.forest} />
        </View>
      )}
      <View style={s.listingCopy}>
        <Text style={s.listingMeta}>
          {listing.category} · {quantity} t
        </Text>
        <Text style={s.listingName}>{listing.name}</Text>
        <Text style={s.listingPrice}>
          {askingPrice} <Text style={s.unit}>/ quintal</Text>
        </Text>
        <View style={s.listingAction}>
          <Text style={s.listingActionLabel}>Details</Text>
          <FarmIcon name="forward" size={16} color={c.clay} />
        </View>
      </View>
    </FarmPressable>
  );
}

const s = StyleSheet.create({
  listing: {
    flex: 1,
    overflow: "hidden",
    backgroundColor: c.white,
    borderColor: c.line,
    borderWidth: 1,
    borderRadius: 16,
  },
  listingPhoto: {
    width: "100%",
    aspectRatio: 1.54,
    maxHeight: 230,
    backgroundColor: c.sage,
  },
  placeholder: { justifyContent: "center", alignItems: "center" },
  listingCopy: { flex: 1, padding: 12, gap: 6 },
  listingName: { color: c.ink, fontSize: 17, fontWeight: "700" },
  listingPrice: {
    color: c.forest,
    fontSize: 19,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  unit: { color: c.ink, fontSize: 12, fontWeight: "500" },
  listingMeta: { color: c.forest, fontSize: 12, lineHeight: 17 },
  listingAction: {
    minHeight: 26,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 3,
    marginTop: "auto",
    paddingTop: 5,
  },
  listingActionLabel: {
    flexShrink: 1,
    color: c.forest,
    fontSize: 13,
    fontWeight: "700",
  },
});
