import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmReveal } from "@/features/dashboard/components/FarmMotion";
import { type Listing, useDemoFarm } from "@/features/dashboard/demo-store";

import { listingPhoto, marketAmount, marketQuantity } from "../market-content";
import {
  openTradePage,
  TradeAction,
  TradeEmpty,
  TradeFeedback,
  tradeCard,
  tradeMuted,
  tradeTitle,
} from "./TradeViewUI";
import { useMarketTrade } from "./trade-store";

const orderFilters = [
  ["Pending orders", "pending"],
  ["Completed orders", "completed"],
  ["Cancelled orders", "cancelled"],
] as const;

export function TradeListings() {
  const { listings } = useDemoFarm();
  const { createOrder } = useMarketTrade();
  const [error, setError] = useState<string | null>(null);
  const active = listings.filter(({ id }) => !id.startsWith("sample-"));

  function simulateOrder(listing: Listing) {
    setError(null);
    try {
      const order = createOrder({
        title: listing.name,
        party: "Demo local buyer",
        channel: listing.bulk ? "Bulk marketplace" : "Direct delivery",
        quantity: listing.minimumQuantity ?? Math.min(1, listing.quantity),
        unitPrice: listing.price * 10,
        unit: "tonne",
        direction: "sale",
        method: listing.deliveryMethod,
      });
      openTradePage("orders", { orderId: order.id });
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Unable to create the demo order.",
      );
    }
  }

  return (
    <FarmReveal className="gap-2.5">
      <View className="flex-row flex-wrap gap-1.5">
        {orderFilters.map(([label, status]) => (
          <TradeAction
            key={status}
            title={label}
            secondary
            onPress={() => openTradePage("orders", { status })}
          />
        ))}
      </View>

      <View className="flex-row flex-wrap items-center justify-between gap-1">
        <Text
          accessibilityRole="header"
          className="text-[16px] font-semibold text-farm-ink"
        >
          Active listings · {active.length}
        </Text>
        <TradeAction
          title="Add product"
          icon="plus"
          onPress={() =>
            router.navigate({
              pathname: "/(tabs)/market",
              params: { create: "1" },
            })
          }
        />
      </View>

      {active.length === 0 && (
        <TradeEmpty
          title="No active listings"
          detail="Publish a product to view it here and try a demo buyer order."
        />
      )}
      {active.map((listing) => {
        const photo = listingPhoto(listing);
        const unitPrice = listing.bulk ? listing.price * 10 : listing.price;
        return (
          <View key={listing.id} className={tradeCard}>
            <View className="flex-row items-center gap-2">
              <View className="relative h-[44px] w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-lg bg-farm-sage">
                {photo ? (
                  <Image
                    source={photo}
                    contentFit="cover"
                    accessible={false}
                    style={StyleSheet.absoluteFill}
                  />
                ) : (
                  <FarmIcon name="leaf" size={18} />
                )}
              </View>
              <View className="min-w-0 flex-1">
                <Text className={tradeTitle}>{listing.name}</Text>
                <Text className={tradeMuted}>
                  {marketQuantity.format(listing.quantity)} t ·{" "}
                  {marketAmount.format(unitPrice)}/
                  {listing.bulk ? "tonne" : "quintal"}
                </Text>
                {!!listing.sellingArea && (
                  <Text className={tradeMuted}>{listing.sellingArea}</Text>
                )}
              </View>
            </View>
            <TradeAction
              title="Simulate buyer order"
              icon="clipboard"
              secondary
              onPress={() => simulateOrder(listing)}
            />
          </View>
        );
      })}
      <TradeFeedback message={error} />
    </FarmReveal>
  );
}
