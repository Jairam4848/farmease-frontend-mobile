import { Image } from "expo-image";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import {
  FarmIcon,
  type FarmIconName,
} from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { farmSerif } from "@/features/dashboard/theme";

import { marketCoverPhoto } from "../market-content";

const workflows = [
  {
    key: "supplies",
    label: "Buy supplies",
    detail: "Seeds to crop care",
    icon: "sprout",
    tone: "bg-[#E4ECDD]",
  },
  {
    key: "buyers",
    label: "Buyer requests",
    detail: "Enquiries & offers",
    icon: "clipboard",
    tone: "bg-[#F5E7C6]",
  },
  {
    key: "bulk",
    label: "Bulk marketplace",
    detail: "Wholesale lots",
    icon: "storage",
    tone: "bg-[#DFEBEA]",
  },
  {
    key: "listings",
    label: "My listings",
    detail: "Active produce",
    icon: "market",
    tone: "bg-[#F1E6DC]",
  },
] as const satisfies readonly {
  key: string;
  label: string;
  detail: string;
  icon: FarmIconName;
  tone: string;
}[];

const management = [
  { key: "orders", label: "Order management", icon: "clipboard" },
  { key: "tracking", label: "Delivery tracking", icon: "truck" },
  { key: "payments", label: "Payment history", icon: "market" },
  { key: "verification", label: "Buyer verification", icon: "shield" },
  { key: "booking", label: "Advance crop booking", icon: "sprout" },
] as const satisfies readonly {
  key: string;
  label: string;
  icon: FarmIconName;
}[];

export function MarketMasthead({
  inventoryCount,
  savedCount,
  compact,
  onCreate,
  onShortlist,
  onPrices,
}: {
  inventoryCount: number;
  savedCount: number;
  compact: boolean;
  onCreate: () => void;
  onShortlist: () => void;
  onPrices: () => void;
}) {
  return (
    <View className="overflow-hidden rounded-[17px] border border-[#29443B] bg-[#17382F]">
      <View className="min-h-[80px] flex-row items-stretch">
        <View className="min-w-0 flex-1 justify-center gap-1 px-3 py-2.5">
          <Text
            accessibilityRole="header"
            className="text-[24px] leading-[29px] text-[#FFF8E7]"
            style={s.display}
          >
            Farm market
          </Text>
          <Text className="text-[12px] leading-[17px] text-[#DAE7D3]">
            {inventoryCount}{" "}
            {inventoryCount === 1 ? "produce listing" : "produce listings"}
          </Text>
        </View>
        {!compact && (
          <View className="relative w-[38%] max-w-[154px] overflow-hidden rounded-bl-[24px] bg-[#29443B]">
            <Image
              source={marketCoverPhoto}
              contentFit="cover"
              contentPosition="right"
              style={StyleSheet.absoluteFill}
              accessible={false}
            />
          </View>
        )}
      </View>
      <View className="flex-row flex-wrap border-t border-[#466257]">
        <FarmPressable
          accessibilityRole="button"
          onPress={onCreate}
          className="min-h-[44px] min-w-[92px] flex-1 flex-row items-center justify-center gap-1.5 bg-[#F2CA76] px-2 py-1 active:opacity-80"
        >
          <FarmIcon name="plus" size={15} color="#203A30" />
          <Text className="shrink text-center text-[12px] font-semibold text-[#203A30]">
            Sell products
          </Text>
        </FarmPressable>
        <FarmPressable
          accessibilityRole="button"
          onPress={onPrices}
          className="min-h-[44px] min-w-[82px] flex-1 flex-row items-center justify-center gap-1 px-1.5 py-1 active:opacity-75"
        >
          <FarmIcon name="trend" size={15} color="#F2CA76" />
          <Text className="shrink text-center text-[12px] font-medium text-[#FFF8E7]">
            Market prices
          </Text>
        </FarmPressable>
        <FarmPressable
          accessibilityRole="button"
          accessibilityLabel={`Produce shortlist, ${savedCount} saved`}
          onPress={onShortlist}
          className="min-h-[44px] min-w-[76px] flex-1 flex-row items-center justify-center gap-1 border-l border-[#466257] px-1.5 py-1 active:opacity-75"
        >
          <FarmIcon name="bookmark" size={14} color="#F2CA76" />
          <Text className="shrink text-center text-[12px] font-medium text-[#FFF8E7]">
            {savedCount ? `Saved ${savedCount}` : "Shortlist"}
          </Text>
        </FarmPressable>
      </View>
    </View>
  );
}

export function MarketWorkflowLinks({
  compact,
  onOpen,
}: {
  compact: boolean;
  onOpen: (key: string) => void;
}) {
  return (
    <FarmReveal delay={35} className="flex-row flex-wrap gap-1.5">
      {workflows.map(({ key, label, detail, icon, tone }) => (
        <FarmPressable
          key={key}
          accessibilityRole="button"
          onPress={() => onOpen(key)}
          className={`min-h-[53px] min-w-0 flex-row items-center gap-2 rounded-[11px] px-2 py-1.5 active:opacity-75 ${tone} ${compact ? "w-full" : "w-[48%] grow"}`}
        >
          <FarmIcon name={icon} size={18} color="#244438" />
          <View className="min-w-0 flex-1 gap-0.5">
            <Text className="text-[13px] font-semibold leading-[17px] text-[#19362D]">
              {label}
            </Text>
            <Text className="text-[11px] leading-[15px] text-[#40584D]">
              {detail}
            </Text>
          </View>
          <FarmIcon name="chevron" size={13} color="#40584D" />
        </FarmPressable>
      ))}
    </FarmReveal>
  );
}

export function MarketManagementLinks({
  onOpen,
}: {
  onOpen: (key: string) => void;
}) {
  return (
    <FarmReveal className="gap-1.5">
      <Text
        accessibilityRole="header"
        className="text-[17px] font-semibold text-[#19362D]"
      >
        Manage sales
      </Text>
      <View className="rounded-[11px] border border-[#E1E2D5] bg-farm-surface px-2.5">
        {management.map(({ key, label, icon }, index) => (
          <FarmPressable
            key={key}
            accessibilityRole="button"
            onPress={() => onOpen(key)}
            className={`min-h-[44px] flex-row items-center gap-2 py-1.5 active:opacity-75 ${index ? "border-t border-[#E1E2D5]" : ""}`}
          >
            <FarmIcon name={icon} size={16} color="#355348" />
            <Text className="min-w-0 flex-1 text-[13px] font-medium text-[#19362D]">
              {label}
            </Text>
            <FarmIcon name="chevron" size={13} color="#40584D" />
          </FarmPressable>
        ))}
      </View>
    </FarmReveal>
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
    <View className="flex-row items-center justify-between gap-2">
      <View className="min-w-0 flex-1 gap-0.5">
        <Text
          accessibilityRole="header"
          className="text-[17px] font-semibold leading-6 text-[#19362D]"
        >
          {title}
        </Text>
        {detail && (
          <Text className="text-[12px] leading-[16px] text-farm-muted">
            {detail}
          </Text>
        )}
      </View>
      <FarmPressable
        accessibilityRole="button"
        accessibilityLabel={`${action}, ${title}`}
        onPress={onAction}
        className="min-h-[44px] max-w-[45%] flex-row items-center gap-1 active:opacity-75"
      >
        <Text className="shrink text-[12px] font-medium text-[#244438]">
          {action}
        </Text>
        <FarmIcon name="forward" size={14} color="#244438" />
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
  onSelect: (value: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={s.rail}
    >
      {categories.map((name) => (
        <FarmPressable
          key={name}
          accessibilityRole="button"
          accessibilityState={{ selected: name === selected }}
          onPress={() => onSelect(name)}
          className={`min-h-[44px] justify-center rounded-[10px] px-2.5 py-1 ${name === selected ? "bg-[#284840]" : "bg-[#ECEEE3]"}`}
        >
          <Text
            className={`text-[12px] font-medium ${name === selected ? "text-white" : "text-[#244438]"}`}
          >
            {name}
          </Text>
        </FarmPressable>
      ))}
    </ScrollView>
  );
}

export function MarketTransport({ onPress }: { onPress: () => void }) {
  return (
    <FarmPressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-[52px] flex-row items-center gap-2 rounded-[11px] bg-[#E1EAE7] px-2.5 py-1.5 active:opacity-75"
    >
      <FarmIcon name="truck" size={19} color="#284840" />
      <View className="min-w-0 flex-1 gap-0.5">
        <Text className="text-[13px] font-semibold leading-[17px] text-[#19362D]">
          Arrange a pickup
        </Text>
        <Text className="text-[11px] leading-[15px] text-[#40584D]">
          Find transport for produce.
        </Text>
      </View>
      <FarmIcon name="forward" size={15} color="#284840" />
    </FarmPressable>
  );
}

const s = StyleSheet.create({
  display: { fontFamily: farmSerif },
  rail: { gap: 5, paddingRight: 2 },
});
