import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

import { DashboardPage } from "@/features/dashboard/components/DashboardUI";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import { FarmToolbar } from "@/features/dashboard/components/FarmWorkspaceUI";
import { useDemoFarm } from "@/features/dashboard/demo-store";

import { TradeBuyers } from "./TradeBuyers";
import { TradeListings } from "./TradeListings";
import { TradeOrders } from "./TradeOrders";
import { TradeSupplies } from "./TradeSupplies";
import { TradeAction, TradeEmpty, TradeFeedback } from "./TradeViewUI";
import { useMarketTrade } from "./trade-store";

const headings = {
  supplies: "Buy supplies",
  listings: "My listings",
  bulk: "Bulk marketplace",
  buyers: "Buyer requests",
  wholesale: "Wholesale buyers",
  apartments: "Apartment community orders",
  hospitality: "Restaurant and hotel orders",
  supermarkets: "Supermarket orders",
  booking: "Advance crop booking",
  verification: "Buyer verification",
  orders: "Order management",
  payments: "Payment history",
  tracking: "Delivery tracking",
} as const;

const spacing = { horizontalPadding: 13, topPadding: 8, sectionGap: 9 };

export function TradeScreen() {
  const { section, buyerId, orderId, status, supplyId } = useLocalSearchParams<{
    section: string;
    buyerId?: string;
    orderId?: string;
    status?: string;
    supplyId?: string;
  }>();
  const { tasks } = useDemoFarm();
  const { ready, storageError } = useMarketTrade();
  const pendingCount = tasks.filter(({ done }) => !done).length;
  const title = Object.hasOwn(headings, section)
    ? headings[section as keyof typeof headings]
    : undefined;

  function openMarket() {
    router.navigate("/(tabs)/market");
  }

  return (
    <DashboardPage compact animateEntrance={false} contentSpacing={spacing}>
      <FarmToolbar title="FarmEase" pendingCount={pendingCount} dense />
      <View className="min-h-[48px] flex-row items-center gap-1.5 border-b border-[#DDE1D2] pb-1">
        <FarmPressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() => (router.canGoBack() ? router.back() : openMarket())}
          className="h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full active:opacity-65"
        >
          <View className="h-[34px] w-[34px] rotate-180 items-center justify-center rounded-full border border-[#D6DDD0] bg-farm-surface">
            <FarmIcon name="forward" size={19} color="#234437" />
          </View>
        </FarmPressable>
        <Text
          accessibilityRole="header"
          className="min-w-0 flex-1 text-[19px] font-semibold leading-6 tracking-[-0.35px] text-farm-forest"
        >
          {title ?? "Market"}
        </Text>
      </View>
      {ready && <TradeFeedback message={storageError} />}
      {!title ? (
        <View className="gap-2">
          <TradeEmpty
            title="Market page unavailable"
            detail="Choose a destination from Market."
          />
          <TradeAction title="Open Market" onPress={openMarket} />
        </View>
      ) : !ready && storageError ? (
        <TradeEmpty title="Market records unavailable" detail={storageError} />
      ) : !ready ? (
        <Text
          accessibilityLiveRegion="polite"
          className="text-[13px] text-farm-muted"
        >
          Loading Market records…
        </Text>
      ) : section === "supplies" ? (
        <TradeSupplies supplyId={supplyId} />
      ) : section === "listings" ? (
        <TradeListings />
      ) : section === "orders" ||
        section === "payments" ||
        section === "tracking" ? (
        <TradeOrders section={section} orderId={orderId} status={status} />
      ) : (
        <TradeBuyers section={section} buyerId={buyerId} />
      )}
    </DashboardPage>
  );
}
