import { Image } from "expo-image";
import { Text, View } from "react-native";

import {
  DemoNote,
  FarmButton,
  FarmInput,
} from "@/features/dashboard/components/DashboardUI";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import {
  WorkspaceAction,
  workspaceStyles,
} from "@/features/dashboard/components/FarmWorkspaceUI";
import { type Listing } from "@/features/dashboard/demo-store";
import { marketPrices } from "@/features/dashboard/home-content";
import { formatRupees } from "@/features/dashboard/theme";

import {
  listingPhoto,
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
          <FarmPressable
            key={category}
            accessibilityRole="button"
            aria-pressed={active}
            onPress={() => onSelect(category)}
            style={[s.chip, active && s.chipSelected]}
          >
            <Text style={[s.chipLabel, active && s.chipLabelSelected]}>
              {category}
            </Text>
          </FarmPressable>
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
      <Text style={[s.listingName, s.sampleCrop]}>{item.crop}</Text>
      <View style={s.sampleQuote}>
        <Text style={s.sampleAmount}>{formatRupees(item.price)}</Text>
        <Text style={s.change}>+{item.change}%</Text>
      </View>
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
        maxLength={12}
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
        maxLength={12}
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
      <View style={s.section}>
        <Text accessibilityRole="header" style={s.listingName}>
          Sample crop prices per tonne
        </Text>
        <View style={workspaceStyles.list}>
          {marketPrices.map((item, index) => (
            <View key={item.crop} style={[s.sampleRow, index > 0 && s.divider]}>
              <SamplePriceRow item={item} />
            </View>
          ))}
        </View>
      </View>
    </>
  );
}

export function MarketShortlist({
  listings,
  onBrowse,
  onSelect,
}: {
  listings: readonly Listing[];
  onBrowse: () => void;
  onSelect: (id: string) => void;
}) {
  if (!listings.length) {
    return (
      <>
        <DemoNote>
          Save a produce listing to compare quantities and asking prices here.
        </DemoNote>
        <FarmButton title="Browse produce" onPress={onBrowse} />
      </>
    );
  }

  return (
    <View style={workspaceStyles.list}>
      {listings.map((listing, index) => (
        <WorkspaceAction
          key={listing.id}
          icon="market"
          title={listing.name}
          detail={`${marketAmount.format(listing.price)} / quintal · ${marketQuantity.format(listing.quantity)} t`}
          divider={index > 0}
          onPress={() => onSelect(listing.id)}
        />
      ))}
    </View>
  );
}

export function MarketListingDetails({
  listing,
  saved,
  onToggleSaved,
  onBack,
}: {
  listing: Listing;
  saved: boolean;
  onToggleSaved: () => void;
  onBack?: () => void;
}) {
  const photo = listingPhoto(listing);
  return (
    <>
      {photo && (
        <Image
          source={photo}
          contentFit="cover"
          accessible={false}
          style={s.detailPhoto}
        />
      )}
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
        <View style={[s.detailRow, s.divider]}>
          <Text style={s.meta}>Estimated price for full lot</Text>
          <Text style={s.detailValue}>
            {marketAmount.format(listing.quantity * 10 * listing.price)}
          </Text>
        </View>
      </View>
      <DemoNote>This listing is available in the FarmEase demo.</DemoNote>
      <FarmButton
        title={saved ? "Remove from shortlist" : "Save to shortlist"}
        onPress={onToggleSaved}
      />
      {onBack && <FarmButton title="Back to shortlist" onPress={onBack} />}
    </>
  );
}
