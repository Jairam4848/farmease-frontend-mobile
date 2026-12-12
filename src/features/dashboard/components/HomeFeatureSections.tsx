import { Image } from "expo-image";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import {
  assistantRoute,
  buyersRoute,
  marketPrices,
  marketPricesRoute,
  marketRoute,
  quickServices,
  serviceRoute,
  smartAlerts,
} from "../home-content";
import { formatRupees } from "../theme";
import { FarmIcon } from "./FarmIcon";
import { FarmPressable, FarmReveal } from "./FarmMotion";
import { HomeSectionHeading } from "./HomeSectionHeading";

const serviceTones = {
  Labour: "bg-[#DCE9C9]",
  Tractor: "bg-[#F2DAC4]",
  Storage: "bg-[#D8E8ED]",
  Transport: "bg-[#F0E4B9]",
} as const;

export function HomeAlerts() {
  return (
    <FarmReveal className="gap-1">
      <HomeSectionHeading title="Smart alerts" caption="Sample incidents" />
      <View className="overflow-hidden rounded-[14px] rounded-tl-[6px] bg-[#F7E9DE]">
        {smartAlerts.map((item, index) => (
          <FarmPressable
            key={item.category}
            accessibilityRole="button"
            onPress={() => router.navigate(item.href)}
            className={`min-h-[48px] flex-row items-stretch border-l-[3px] border-l-[#AB5945] ${index ? "border-t border-t-[#E5CBBB]" : ""}`}
          >
            <View className="min-w-0 flex-1 flex-row items-center gap-2.5 px-2.5 py-1.5">
              <View className="h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-[#F0D6C6]">
                <FarmIcon name={item.icon} size={16} color="#853E31" />
              </View>
              <View className="min-w-0 flex-1">
                <Text className="text-[13px] font-semibold leading-[17px] text-[#5B302A]">
                  {item.category}
                </Text>
                <Text className="text-[11px] leading-[15px] text-[#654E45]">
                  {item.detail}
                </Text>
              </View>
              <FarmIcon name="chevron" size={14} color="#853E31" />
            </View>
          </FarmPressable>
        ))}
      </View>
    </FarmReveal>
  );
}

export function HomeQuickServices({
  singleColumn,
  onShortcuts,
}: {
  singleColumn: boolean;
  onShortcuts: () => void;
}) {
  return (
    <FarmReveal delay={90}>
      <HomeSectionHeading
        title="Quick services"
        action="All shortcuts"
        onAction={onShortcuts}
      />
      <View className="flex-row flex-wrap overflow-hidden rounded-[15px] border border-[#D8DBC8] bg-[#F0F1E1]">
        {quickServices.map((service, index) => (
          <FarmPressable
            key={service.id}
            accessibilityRole="button"
            onPress={() => router.navigate(serviceRoute(service.id))}
            className={`min-w-0 items-center active:bg-[#E5E9D1] ${
              singleColumn
                ? `min-h-[44px] w-1/2 flex-row gap-2 px-2.5 py-1.5 ${index % 2 ? "border-l border-l-[#D8DBC8]" : ""} ${index > 1 ? "border-t border-t-[#D8DBC8]" : ""}`
                : `min-h-[62px] flex-1 justify-center gap-1 px-0.5 py-1.5 ${index ? "border-l border-l-[#D8DBC8]" : ""}`
            }`}
          >
            <View
              className={`h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[11px] ${serviceTones[service.id]}`}
            >
              <FarmIcon name={service.icon} size={17} color="#244439" />
            </View>
            <Text
              className={`min-w-0 shrink text-[11px] font-semibold leading-[14px] text-[#2A4338] ${singleColumn ? "" : "text-center"}`}
            >
              {service.label}
            </Text>
          </FarmPressable>
        ))}
      </View>
    </FarmReveal>
  );
}

export function HomeMarketOpportunities() {
  return (
    <FarmReveal>
      <HomeSectionHeading
        title="Market opportunities"
        action="View prices"
        onAction={() => router.navigate(marketPricesRoute)}
      />
      <View className="overflow-hidden rounded-[18px] rounded-br-[8px] border border-[#DFDECE] bg-[#FFFCF2]">
        {marketPrices.slice(0, 2).map((item, index) => (
          <FarmPressable
            key={item.crop}
            accessibilityRole="button"
            accessibilityHint="Opens sample market prices"
            onPress={() => router.navigate(marketPricesRoute)}
            className={`min-h-[49px] flex-row items-center gap-2.5 px-2.5 py-1.5 ${index ? "border-t border-[#E6DFCB]" : ""}`}
          >
            <View className="relative h-[33px] w-[40px] shrink-0 overflow-hidden rounded-lg rounded-br-sm bg-farm-sage">
              <Image
                source={item.image}
                contentFit="cover"
                accessible={false}
                style={StyleSheet.absoluteFill}
              />
            </View>
            <View className="min-w-0 flex-1">
              <Text className="text-[13px] font-semibold leading-[17px] text-[#23382C]">
                {item.crop}
              </Text>
              <Text className="text-[11px] leading-[15px] text-[#4F6155]">
                Sample · per tonne
              </Text>
            </View>
            <View className="max-w-[47%] items-end">
              <Text className="text-right text-[14px] font-semibold leading-[18px] tabular-nums text-[#173F32]">
                {formatRupees(item.price)}
              </Text>
              <Text className="text-right text-[11px] font-semibold leading-[15px] text-[#34604C]">
                ↑ {item.change}%
              </Text>
            </View>
          </FarmPressable>
        ))}

        <View className="border-t border-[#E6DFCB] bg-[#F8EED7]">
          <FarmPressable
            accessibilityRole="button"
            onPress={() => router.navigate(buyersRoute)}
            className="min-h-[44px] flex-row items-center gap-2 px-2.5 py-1"
          >
            <FarmIcon name="market" size={16} color="#784F28" />
            <View className="min-w-0 flex-1">
              <Text className="text-[13px] font-semibold leading-[17px] text-[#4E3926]">
                Buyer requests
              </Text>
              <Text className="text-[11px] leading-[15px] text-[#644C35]">
                See sample demand for produce
              </Text>
            </View>
            <FarmIcon name="arrow" size={13} color="#784F28" />
          </FarmPressable>
          <FarmPressable
            accessibilityRole="button"
            onPress={() =>
              router.navigate({
                pathname: marketRoute,
                params: { create: "1" },
              })
            }
            className="min-h-[44px] flex-row items-center gap-2 border-t border-[#E6D5AD] px-2.5 py-1"
          >
            <FarmIcon name="plus" size={16} color="#784F28" />
            <Text className="min-w-0 flex-1 text-[13px] font-semibold leading-[17px] text-[#4E3926]">
              List your harvest
            </Text>
            <FarmIcon name="forward" size={13} color="#784F28" />
          </FarmPressable>
        </View>
      </View>
    </FarmReveal>
  );
}

export function HomeFarmingAssistant() {
  return (
    <FarmReveal>
      <FarmPressable
        accessibilityRole="button"
        onPress={() => router.navigate(assistantRoute)}
        className="min-h-[53px] flex-row items-center gap-2.5 rounded-[15px] rounded-tr-[6px] bg-[#16362C] px-2.5 py-1.5"
      >
        <View className="h-[32px] w-[32px] items-center justify-center rounded-full border border-[#7D9B79] bg-[#234638]">
          <FarmIcon name="community" size={17} color="#E3F39D" />
        </View>
        <View className="min-w-0 flex-1">
          <Text className="text-[14px] font-semibold leading-[18px] text-[#FFF8E9]">
            Farming assistant
          </Text>
          <Text className="text-[11px] leading-[15px] text-[#D2E0D1]">
            Ask a question for offline farm guidance.
          </Text>
        </View>
        <FarmIcon name="arrow" size={15} color="#E3F39D" />
      </FarmPressable>
    </FarmReveal>
  );
}
