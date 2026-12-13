import { router, type Href } from "expo-router";
import type { ReactNode } from "react";
import { Text, View } from "react-native";

import {
  FarmIcon,
  type FarmIconName,
} from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";

export const tradeCard =
  "gap-2 rounded-[14px] border border-[#E0DFCB] bg-farm-surface p-3";
export const tradeBody = "text-[13px] leading-[18px] text-[#4E6356]";
export const tradeTitle =
  "text-[14px] font-semibold leading-[19px] text-farm-ink";
export const tradeMuted = "text-[12px] leading-[17px] text-[#4E6356]";

export function openTradePage(
  section: string,
  params: Record<string, string> = {},
) {
  router.push({
    pathname: "/(tabs)/trade/[section]",
    params: { ...params, section },
  } as Href);
}

export function TradeAction({
  title,
  onPress,
  icon,
  secondary = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  icon?: FarmIconName;
  secondary?: boolean;
  disabled?: boolean;
}) {
  const color = secondary ? "#234437" : "#FFFDF6";
  return (
    <FarmPressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-[44px] min-w-0 flex-row items-center justify-center gap-1.5 rounded-[10px] border px-3 py-1.5 active:opacity-75 disabled:opacity-55 ${secondary ? "border-[#CDD8C5] bg-[#F0F3E5]" : "border-farm-forest bg-farm-forest"}`}
    >
      {icon && <FarmIcon name={icon} size={15} color={color} />}
      <Text
        className={`shrink text-center text-[13px] font-semibold leading-[18px] ${secondary ? "text-farm-forest" : "text-farm-surface"}`}
      >
        {title}
      </Text>
    </FarmPressable>
  );
}

export function TradeRow({
  title,
  detail,
  icon,
  aside,
  onPress,
}: {
  title: string;
  detail: string;
  icon: FarmIconName;
  aside?: ReactNode;
  onPress: () => void;
}) {
  return (
    <FarmPressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-[52px] flex-row items-center gap-2 border-b border-[#E4E5D4] px-2.5 py-1.5 active:bg-[#EBEFDF]"
    >
      <View className="h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[9px] bg-farm-sage">
        <FarmIcon name={icon} size={15} color="#244536" />
      </View>
      <View className="min-w-0 flex-1">
        <Text className={tradeTitle}>{title}</Text>
        <Text className={tradeMuted}>{detail}</Text>
      </View>
      {aside}
      <FarmIcon name="chevron" size={14} color="#345344" />
    </FarmPressable>
  );
}

export function TradeFeedback({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <Text
      accessibilityRole="alert"
      className="rounded-[8px] bg-[#F8E5D9] p-2 text-[13px] leading-[18px] text-[#7D3027]"
    >
      {message}
    </Text>
  );
}

export function TradeEmpty({
  title,
  detail,
}: {
  title: string;
  detail: string;
}) {
  return (
    <View className={tradeCard}>
      <Text className={tradeTitle}>{title}</Text>
      <Text className={tradeBody}>{detail}</Text>
    </View>
  );
}

const dateTime = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});
export function tradeTime(timestamp: number) {
  return dateTime.format(new Date(timestamp));
}

export const tonnes = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});
