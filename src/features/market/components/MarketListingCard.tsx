import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import { type Listing } from "@/features/dashboard/demo-store";
import { farmColors as c, farmSerif } from "@/features/dashboard/theme";

import {
  listingAskingPrice,
  listingPhoto,
  listingPriceUnit,
  marketQuantity,
} from "../market-content";
import { marketColors as m } from "../market-styles";

export function MarketListingCard({
  listing,
  saved,
  onPress,
  onToggleSaved,
}: {
  listing: Listing;
  saved: boolean;
  onPress: () => void;
  onToggleSaved: () => void;
}) {
  const photo = listingPhoto(listing);
  const askingPrice = listingAskingPrice(listing);
  const quantity = marketQuantity.format(listing.quantity);

  return (
    <View style={s.listing}>
      <FarmPressable
        accessibilityRole="button"
        accessibilityLabel={`${listing.name}, ${askingPrice} per ${listingPriceUnit(listing)}, ${quantity} tonnes`}
        accessibilityHint="Opens the listing details"
        onPress={onPress}
        style={s.details}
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
            <FarmIcon name="sprout" size={34} color={m.ink} />
          </View>
        )}
        <View style={s.listingCopy}>
          <Text style={s.listingMeta}>
            {listing.category} · {quantity} t
          </Text>
          <Text style={s.listingName}>{listing.name}</Text>
          <View style={s.priceRow}>
            <View style={s.quote}>
              <Text style={s.listingPrice}>{askingPrice}</Text>
              <Text style={s.unit}>/ {listingPriceUnit(listing)}</Text>
            </View>
            <FarmIcon name="arrow" size={15} color={m.ink} />
          </View>
        </View>
      </FarmPressable>
      <FarmPressable
        accessibilityRole="button"
        accessibilityLabel={
          saved
            ? `Remove ${listing.name} from shortlist`
            : `Save ${listing.name} to shortlist`
        }
        onPress={onToggleSaved}
        style={[s.save, saved && s.saved]}
      >
        <FarmIcon name={saved ? "check" : "bookmark"} size={19} color={m.ink} />
      </FarmPressable>
    </View>
  );
}

const s = StyleSheet.create({
  listing: {
    flex: 1,
    backgroundColor: m.cream,
    borderColor: c.line,
    borderWidth: 1,
    borderRadius: 13,
    overflow: "hidden",
  },
  details: { flex: 1 },
  listingPhoto: {
    width: "100%",
    aspectRatio: 2.05,
    minHeight: 65,
    maxHeight: 110,
    backgroundColor: m.sage,
  },
  placeholder: { alignItems: "center", justifyContent: "center" },
  listingCopy: {
    flex: 1,
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 9,
    gap: 3,
  },
  listingMeta: { color: c.muted, fontSize: 12, fontWeight: "500" },
  listingName: {
    color: m.ink,
    fontFamily: farmSerif,
    fontSize: 17,
    letterSpacing: -0.4,
    flexShrink: 1,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 3,
    marginTop: "auto",
    paddingTop: 6,
    borderTopWidth: 1,
    borderColor: c.line,
  },
  quote: {
    flex: 1,
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    columnGap: 3,
    minWidth: 0,
  },
  listingPrice: {
    color: m.ink,
    fontSize: 15,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
    flexShrink: 1,
  },
  unit: { color: c.muted, fontSize: 11, fontWeight: "500" },
  save: {
    position: "absolute",
    top: 5,
    right: 5,
    zIndex: 1,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: m.cream,
    borderWidth: 1,
    borderColor: c.line,
  },
  saved: { backgroundColor: m.marigold, borderColor: m.marigold },
});
