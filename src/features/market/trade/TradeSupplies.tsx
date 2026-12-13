import { Image } from "expo-image";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { Keyboard, StyleSheet, Text, View } from "react-native";

import { AppInput } from "@/components/ui/AppInput";
import {
  FarmIcon,
  type FarmIconName,
} from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { formatRupees } from "@/features/dashboard/theme";

import { useMarketTrade } from "./trade-store";

const suppliesPhoto = require("../../../../assets/images/services/supplies.jpg");

const categoryDetails = {
  Seeds: { icon: "sprout", tone: "bg-[#E1EAD1]" },
  Fertilizers: { icon: "drop", tone: "bg-[#DFECF1]" },
  Pesticides: { icon: "shield", tone: "bg-[#F4E3CD]" },
  "Organic Products": { icon: "leaf", tone: "bg-[#EEE5DB]" },
} satisfies Record<string, { icon: FarmIconName; tone: string }>;

type Category = keyof typeof categoryDetails;

const categories: Category[] = [
  "Seeds",
  "Fertilizers",
  "Pesticides",
  "Organic Products",
];

type Supply = {
  id: string;
  name: string;
  category: Category;
  pack: string;
  price: number;
  supplier: string;
  description: string;
};

const catalog: Supply[] = [
  {
    id: "maize-seed",
    name: "Maize seed",
    category: "Seeds",
    pack: "4 kg bag",
    price: 1260,
    supplier: "Deccan Seed Centre",
    description:
      "A sample listing for a sealed maize seed bag. Contact the supplier for variety and lot details when placing a real order.",
  },
  {
    id: "green-gram-seed",
    name: "Green gram seed",
    category: "Seeds",
    pack: "2 kg bag",
    price: 680,
    supplier: "Deccan Seed Centre",
    description:
      "A sample green gram seed listing for small plots and trial planting.",
  },
  {
    id: "potash-fertilizer",
    name: "Potash fertilizer",
    category: "Fertilizers",
    pack: "25 kg bag",
    price: 970,
    supplier: "Kisan Supply Depot",
    description: "A sample packaged fertilizer listing, sold by the bag.",
  },
  {
    id: "soil-nutrients",
    name: "Micronutrient mix",
    category: "Fertilizers",
    pack: "5 kg bag",
    price: 540,
    supplier: "Kisan Supply Depot",
    description:
      "A sample micronutrient pack. Confirm composition and crop suitability with the supplier.",
  },
  {
    id: "crop-protection",
    name: "Crop protection spray",
    category: "Pesticides",
    pack: "500 ml bottle",
    price: 460,
    supplier: "Village Crop Care",
    description:
      "A sample crop protection listing. The supplier would provide the exact product and its label before purchase.",
  },
  {
    id: "vermicompost",
    name: "Vermicompost",
    category: "Organic Products",
    pack: "20 kg bag",
    price: 430,
    supplier: "Green Soil Collective",
    description: "A sample vermicompost listing for a sealed bag.",
  },
  {
    id: "coco-coir",
    name: "Coco coir block",
    category: "Organic Products",
    pack: "5 kg block",
    price: 320,
    supplier: "Green Soil Collective",
    description:
      "A sample compressed coco coir block for potting and nursery work.",
  },
];

export function TradeSupplies({ supplyId }: { supplyId?: string }) {
  const [category, setCategory] = useState<Category | null>(null);
  const selected = catalog.find((supply) => supply.id === supplyId);
  if (selected) return <SupplyDetail key={selected.id} supply={selected} />;

  const shown = category
    ? catalog.filter((supply) => supply.category === category)
    : catalog;

  return (
    <View className="gap-2.5">
      <FarmReveal className="relative min-h-[83px] flex-row items-stretch overflow-hidden rounded-2xl bg-[#193A32]">
        <View className="min-w-0 flex-1 justify-center gap-0.5 p-3">
          <Text className="text-[15px] font-semibold leading-5 text-white">
            Farm supply catalogue
          </Text>
          <Text className="text-[12px] leading-4 text-[#DEEDDC]">
            Compare pack sizes and demo prices.
          </Text>
        </View>
        <View className="relative w-[30%] min-w-[60px] max-w-[120px]">
          <Image
            source={suppliesPhoto}
            contentFit="cover"
            accessibilityIgnoresInvertColors
            accessible={false}
            style={StyleSheet.absoluteFill}
          />
        </View>
      </FarmReveal>

      <View
        className="flex-row flex-wrap gap-1.5"
        accessibilityRole="radiogroup"
        accessibilityLabel="Supply category"
      >
        {[null, ...categories].map((item) => {
          const checked = category === item;
          return (
            <FarmPressable
              key={item ?? "all"}
              accessibilityRole="radio"
              accessibilityState={{ checked }}
              onPress={() => setCategory(item)}
              className={
                "min-h-[44px] min-w-[44px] justify-center rounded-xl border px-2.5 py-1.5 " +
                (checked
                  ? "border-[#193A32] bg-[#193A32]"
                  : "border-farm-line bg-farm-surface")
              }
            >
              <Text
                className={
                  "text-[12px] font-medium leading-4 " +
                  (checked ? "text-white" : "text-farm-ink")
                }
              >
                {item ?? "All supplies"}
              </Text>
            </FarmPressable>
          );
        })}
      </View>

      {supplyId && (
        <Text
          accessibilityRole="alert"
          className="text-[13px] leading-5 text-[#88362D]"
        >
          This supply is no longer available. Choose another item below.
        </Text>
      )}

      <FarmReveal
        className="overflow-hidden rounded-2xl border border-farm-line bg-farm-surface"
        animateLayout
      >
        {shown.map((supply, index) => (
          <FarmPressable
            key={supply.id}
            accessibilityRole="button"
            onPress={() =>
              router.push({
                pathname: "/(tabs)/trade/[section]",
                params: { section: "supplies", supplyId: supply.id },
              })
            }
            className={
              "min-h-[58px] flex-row items-center gap-2 px-2.5 py-1.5 " +
              (index ? "border-t border-farm-line" : "")
            }
          >
            <SupplyIcon category={supply.category} />
            <View className="min-w-0 flex-1 gap-0.5">
              <Text className="text-[13px] font-medium leading-4 text-farm-ink">
                {supply.name}
              </Text>
              <Text className="text-[11px] leading-4 text-farm-muted">
                {supply.pack} · {supply.supplier}
              </Text>
            </View>
            <Text className="max-w-[29%] shrink text-right text-[13px] font-medium tabular-nums text-farm-forest">
              {formatRupees(supply.price)}
            </Text>
            <FarmIcon name="chevron" size={14} color="#4D6658" />
          </FarmPressable>
        ))}
      </FarmReveal>
    </View>
  );
}

function SupplyIcon({ category }: { category: Category }) {
  const { icon, tone } = categoryDetails[category];
  return (
    <View
      className={
        "h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] " +
        tone
      }
      accessible={false}
    >
      <FarmIcon name={icon} size={17} color="#244839" />
    </View>
  );
}

function SupplyDetail({ supply }: { supply: Supply }) {
  const { createOrder, ready } = useMarketTrade();
  const [packs, setPacks] = useState("1");
  const [error, setError] = useState<string>();
  const [placing, setPlacing] = useState(false);
  const submitting = useRef(false);
  const quantity = /^\d{1,3}$/.test(packs.trim()) ? Number(packs.trim()) : 0;

  function placeOrder() {
    if (submitting.current) return;
    if (!quantity) {
      setError("Enter between 1 and 999 packs.");
      return;
    }

    submitting.current = true;
    setPlacing(true);
    setError(undefined);
    let order;
    try {
      order = createOrder({
        title: supply.name,
        party: supply.supplier,
        channel: "supplies",
        direction: "purchase",
        quantity,
        unitPrice: supply.price,
        unit: "pack",
        method: "Supplier delivery",
      });
    } catch (failure) {
      submitting.current = false;
      setPlacing(false);
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not place this order.",
      );
      return;
    }
    Keyboard.dismiss();
    router.replace({
      pathname: "/(tabs)/trade/[section]",
      params: { section: "orders", orderId: order.id },
    });
  }

  return (
    <View className="gap-2.5">
      <FarmReveal className="gap-2 rounded-2xl border border-farm-line bg-farm-surface p-3">
        <View className="flex-row items-center gap-2">
          <SupplyIcon category={supply.category} />
          <View className="min-w-0 flex-1 gap-0.5">
            <Text
              accessibilityRole="header"
              className="text-[19px] font-medium leading-6 text-farm-ink"
            >
              {supply.name}
            </Text>
            <Text className="text-[12px] leading-4 text-farm-muted">
              {supply.category} · {supply.pack}
            </Text>
          </View>
        </View>
        <Text className="text-[13px] leading-[18px] text-farm-ink">
          {supply.description}
        </Text>
        <View className="flex-row flex-wrap items-baseline justify-between gap-x-2 border-t border-farm-line pt-2">
          <Text className="text-[12px] leading-4 text-farm-muted">
            {supply.supplier}
          </Text>
          <Text className="text-[13px] font-medium tabular-nums text-farm-forest">
            {formatRupees(supply.price)} / pack
          </Text>
        </View>
      </FarmReveal>

      <View className="gap-2 rounded-2xl bg-[#EAF0DF] p-3">
        <AppInput
          label="Packs"
          accessibilityHint="Enter a whole number between 1 and 999."
          value={packs}
          onChangeText={(value) => {
            setPacks(value);
            setError(undefined);
          }}
          inputMode="numeric"
          keyboardType="number-pad"
          maxLength={3}
          editable={!placing}
          error={error}
        />
        <View className="flex-row flex-wrap justify-between gap-1">
          <Text className="text-[12px] leading-4 text-farm-muted">
            Demo total
          </Text>
          <Text className="text-[15px] font-semibold leading-5 tabular-nums text-farm-forest">
            {quantity ? formatRupees(quantity * supply.price) : "—"}
          </Text>
        </View>
        <FarmPressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !ready || placing, busy: placing }}
          disabled={!ready || placing}
          className={
            "min-h-[44px] flex-row items-center justify-between gap-2 rounded-xl bg-[#193A32] px-3 py-2 " +
            (!ready || placing ? "opacity-60" : "")
          }
          onPress={placeOrder}
        >
          <Text className="min-w-0 flex-1 text-[13px] font-medium leading-5 text-white">
            {placing ? "Placing order" : "Place demo order"}
          </Text>
          <FarmIcon name="forward" size={16} color="#DAECAB" />
        </FarmPressable>
        <Text className="text-[12px] leading-4 text-[#4B6055]">
          Saved on this device. No supplier is contacted and no payment is
          collected.
        </Text>
      </View>
    </View>
  );
}
