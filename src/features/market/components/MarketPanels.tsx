import { Image } from "expo-image";
import { Pressable, Text, View } from "react-native";

import {
  DemoNote,
  FarmButton,
  FarmInput,
} from "@/features/dashboard/components/DashboardUI";
import { workspaceStyles } from "@/features/dashboard/components/FarmWorkspaceUI";
import { type Listing } from "@/features/dashboard/demo-store";
import { marketPrices } from "@/features/dashboard/home-content";
import { formatRupees } from "@/features/dashboard/theme";

import {
  marketAmount,
  marketCategories,
  marketQuantity,
} from "../market-content";
import { marketStyles as s } from "../market-styles";
import { MarketTrend } from "./MarketPriceTrend";

export function CategoryChips({
  categories,
  selected,
  onSelect,
}: {
  categories: readonly string[];
  selected: string;
  onSelect: (category: string) => void;
}) {
  return (
    <View style={s.chips}>
      {categories.map((category) => {
        const active = category === selected;
        return (
          <Pressable
            key={category}
            accessibilityRole="button"
            aria-pressed={active}
            onPress={() => onSelect(category)}
            style={({ pressed }) => [
              s.chip,
              active && s.chipSelected,
              pressed && workspaceStyles.pressed,
            ]}
          >
            <Text style={[s.chipLabel, active && s.chipLabelSelected]}>
              {category}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function SamplePriceRow({ item }: { item: (typeof marketPrices)[number] }) {
  return (
    <>
      <Image
        source={item.image}
        style={s.samplePhoto}
        contentFit="cover"
        accessible={false}
      />
      <View style={s.flexCopy}>
        <Text style={s.listingName}>{item.crop}</Text>
        <Text style={s.meta}>{formatRupees(item.price)} / tonne</Text>
      </View>
      <Text style={s.change}>+{item.change}%</Text>
    </>
  );
}

export function MarketListingForm({
  name,
  quantity,
  price,
  category,
  error,
  setName,
  setQuantity,
  setPrice,
  setCategory,
  clearError,
  saveListing,
}: {
  name: string;
  quantity: string;
  price: string;
  category: string;
  error: string | null;
  setName: (value: string) => void;
  setQuantity: (value: string) => void;
  setPrice: (value: string) => void;
  setCategory: (value: string) => void;
  clearError: () => void;
  saveListing: () => void;
}) {
  return (
    <>
      <DemoNote>Listings are saved in your local demo farm.</DemoNote>
      <FarmInput
        label="Crop or produce name"
        placeholder="e.g. Maize"
        value={name}
        onChangeText={(value) => {
          setName(value);
          clearError();
        }}
      />
      <View style={s.section}>
        <Text style={s.fieldLabel}>Category</Text>
        <CategoryChips
          categories={marketCategories}
          selected={category}
          onSelect={setCategory}
        />
      </View>
      <FarmInput
        label="Available quantity (tonnes)"
        keyboardType="decimal-pad"
        placeholder="e.g. 12"
        value={quantity}
        onChangeText={(value) => {
          setQuantity(value);
          clearError();
        }}
      />
      <FarmInput
        label="Asking price (₹ per quintal)"
        keyboardType="decimal-pad"
        placeholder="e.g. 2240"
        value={price}
        onChangeText={(value) => {
          setPrice(value);
          clearError();
        }}
      />
      {error && (
        <Text accessibilityRole="alert" style={s.error}>
          {error}
        </Text>
      )}
      <FarmButton title="Save demo listing" onPress={saveListing} />
    </>
  );
}

export function MarketPricesPanel({ stackedTrend }: { stackedTrend: boolean }) {
  return (
    <>
      <MarketTrend stacked={stackedTrend} />
      <DemoNote>
        These illustrations use sample prices and changes. The crops below are
        priced per tonne.
      </DemoNote>
      <View style={workspaceStyles.list}>
        {marketPrices.map((item, index) => (
          <View key={item.crop} style={[s.sampleRow, index > 0 && s.divider]}>
            <SamplePriceRow item={item} />
          </View>
        ))}
      </View>
    </>
  );
}

export function MarketListingDetails({ listing }: { listing: Listing }) {
  return (
    <>
      <View style={workspaceStyles.list}>
        <View style={s.detailRow}>
          <Text style={s.meta}>Category</Text>
          <Text style={s.detailValue}>{listing.category}</Text>
        </View>
        <View style={[s.detailRow, s.divider]}>
          <Text style={s.meta}>Available quantity</Text>
          <Text style={s.detailValue}>
            {marketQuantity.format(listing.quantity)} tonnes
          </Text>
        </View>
        <View style={[s.detailRow, s.divider]}>
          <Text style={s.meta}>Quantity in quintals</Text>
          <Text style={s.detailValue}>
            {marketQuantity.format(listing.quantity * 10)} quintals
          </Text>
        </View>
        <View style={[s.detailRow, s.divider]}>
          <Text style={s.meta}>Asking price per quintal</Text>
          <Text style={s.detailValue}>
            {marketAmount.format(listing.price)}
          </Text>
        </View>
      </View>
      <DemoNote>This listing is available in the FarmEase demo.</DemoNote>
    </>
  );
}
