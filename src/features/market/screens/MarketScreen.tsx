import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Keyboard,
  Pressable,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  DashboardModal,
  DashboardPage,
  dashboardPageMaxWidth,
  FarmButton,
} from "@/features/dashboard/components/DashboardUI";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import {
  FarmToolbar,
  workspaceStyles,
} from "@/features/dashboard/components/FarmWorkspaceUI";
import { useDemoFarm } from "@/features/dashboard/demo-store";
import { serviceRoute } from "@/features/dashboard/home-content";
import { farmColors as c, positiveNumber } from "@/features/dashboard/theme";

import {
  MarketCategoryTiles,
  MarketSectionHeading,
  MarketTransport,
  SellerBanner,
} from "../components/MarketBrowse";
import { MarketListingCard } from "../components/MarketListingCard";
import {
  CategoryChips,
  MarketListingDetails,
  MarketListingForm,
  MarketPricesPanel,
} from "../components/MarketPanels";
import { MarketTrend } from "../components/MarketPriceTrend";
import { allProduce, marketCategories } from "../market-content";
import {
  categoryGap,
  listingGap,
  marketContentSpacing,
  marketStyles as s,
} from "../market-styles";

type Panel = "create" | "filters" | "prices" | { listingId: string } | null;
const browseCategories = [allProduce, ...marketCategories];

export function MarketScreen() {
  const { create } = useLocalSearchParams<{ create?: string }>();
  const { tasks, listings, addListing } = useDemoFarm();
  const { width, fontScale } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(allProduce);
  const [showAll, setShowAll] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState<string>("Grains");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const pendingCount = tasks.filter((task) => !task.done).length;
  const searchText = query.trim().toLowerCase();
  const hasFilters = Boolean(searchText) || filter !== allProduce;
  const showOverview = !hasFilters && !showAll;
  const visibleListings = listings.filter(
    (listing) =>
      (filter === allProduce || listing.category === filter) &&
      (listing.name.toLowerCase().includes(searchText) ||
        listing.category.toLowerCase().includes(searchText)),
  );
  const displayedListings = showOverview
    ? visibleListings.slice(0, 3)
    : visibleListings;
  const showForm = panel === "create" || create === "1";
  const selectedListing =
    panel && typeof panel === "object"
      ? listings.find((listing) => listing.id === panel.listingId)
      : undefined;
  const showPrices = panel === "prices" && !showForm;
  const showFilters = panel === "filters" && !showForm;
  const panelTitle = showForm
    ? "List your produce"
    : showPrices
      ? "Sample market prices"
      : showFilters
        ? "Filter listings"
        : (selectedListing?.name ?? "");

  const pageWidth = Math.max(
    0,
    Math.min(width - left - right, dashboardPageMaxWidth) -
      2 * marketContentSpacing.horizontalPadding,
  );
  const columns =
    pageWidth >= 290 && fontScale <= 1.23
      ? 3
      : pageWidth >= 260 && fontScale <= 1.5
        ? 2
        : 1;
  const listingWidth = Math.floor(
    (pageWidth - (columns - 1) * listingGap) / columns,
  );
  const categoryWidth = Math.max(
    Math.ceil(60 * Math.max(1, fontScale)),
    Math.floor((pageWidth - 5 * categoryGap) / 6),
  );
  const stackedTrend = pageWidth < 275 || fontScale > 1.32;

  function clearFilters() {
    setQuery("");
    setFilter(allProduce);
  }

  function openForm() {
    setError(null);
    if (filter !== allProduce) setCategory(filter);
    setPanel("create");
  }

  function openFilters() {
    Keyboard.dismiss();
    setPanel("filters");
  }

  function closePanel() {
    setPanel(null);
    setError(null);
    if (create === "1") router.setParams({ create: undefined });
  }

  function saveListing() {
    const parsedQuantity = positiveNumber(quantity);
    const parsedPrice = positiveNumber(price);
    if (
      name.trim().length < 2 ||
      parsedQuantity === null ||
      parsedPrice === null
    ) {
      setError(
        "Enter a crop name and positive quantity and price (up to two decimal places).",
      );
      return;
    }
    addListing({
      name: name.trim(),
      quantity: parsedQuantity,
      price: parsedPrice,
      category,
    });
    setName("");
    setQuantity("");
    setPrice("");
    setError(null);
    clearFilters();
    setNotice("Listing saved to your demo farm.");
    closePanel();
  }

  return (
    <DashboardPage
      compact
      animateEntrance={false}
      contentSpacing={marketContentSpacing}
    >
      <FarmToolbar
        title="FarmEase"
        subtitle="Produce marketplace"
        pendingCount={pendingCount}
      />

      <View style={s.searchRow}>
        <View style={s.search}>
          <FarmIcon name="search" size={19} color={c.forest} />
          <TextInput
            accessibilityLabel="Search listings"
            placeholder="Search produce"
            placeholderTextColor={c.forest}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={Keyboard.dismiss}
            style={s.searchInput}
          />
          {query.length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery("")}
              style={({ pressed }) => [
                s.clearSearch,
                pressed && workspaceStyles.pressed,
              ]}
            >
              <FarmIcon name="close" size={17} color={c.forest} />
            </Pressable>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Filter listings"
          onPress={openFilters}
          style={({ pressed }) => [
            s.filterButton,
            filter !== allProduce && s.filterButtonSelected,
            pressed && workspaceStyles.pressed,
          ]}
        >
          <FarmIcon name="filters" size={20} color={c.forest} />
        </Pressable>
      </View>

      {showOverview && (
        <SellerBanner
          expanded={fontScale > 1.2 || pageWidth < 280}
          onCreate={openForm}
        />
      )}

      {!searchText && (
        <View style={s.section}>
          <MarketSectionHeading
            title="Shop by category"
            icon="market"
            action="View all"
            onAction={openFilters}
          />
          <MarketCategoryTiles
            width={categoryWidth}
            selected={filter}
            onSelect={(choice) =>
              setFilter(filter === choice ? allProduce : choice)
            }
            onMore={openFilters}
          />
        </View>
      )}

      {showOverview && (
        <View style={s.section}>
          <MarketSectionHeading
            title="Market Price Trends"
            icon="trend"
            action="View all"
            onAction={() => setPanel("prices")}
          />
          <MarketTrend
            stacked={stackedTrend}
            onPress={() => setPanel("prices")}
          />
        </View>
      )}

      <View style={s.section}>
        <MarketSectionHeading
          title={showOverview ? "Featured Listings" : "Produce listings"}
          icon="cart"
          action={
            showOverview
              ? "View all"
              : hasFilters
                ? "Clear filters"
                : "Show featured"
          }
          onAction={
            showOverview
              ? () => setShowAll(true)
              : hasFilters
                ? clearFilters
                : () => setShowAll(false)
          }
        />
        <Text style={s.meta}>
          {filter === allProduce
            ? "Demo listings · asking prices"
            : "Demo listings · " + filter}
        </Text>
        {notice && (
          <Text accessibilityLiveRegion="polite" style={s.notice}>
            {notice}
          </Text>
        )}
        {displayedListings.length ? (
          <View style={s.listingGrid}>
            {displayedListings.map((listing) => (
              <MarketListingCard
                key={listing.id}
                listing={listing}
                width={listingWidth}
                onPress={() => {
                  Keyboard.dismiss();
                  setPanel({ listingId: listing.id });
                }}
              />
            ))}
          </View>
        ) : (
          <View style={s.empty}>
            <FarmIcon name="search" size={23} color={c.forest} />
            <View style={s.flexCopy}>
              <Text style={s.listingName}>
                {hasFilters ? "No matching listings" : "No produce listed"}
              </Text>
              <Text style={s.meta}>
                {hasFilters
                  ? "Try a different search or category."
                  : "Add produce to see it here."}
              </Text>
              {hasFilters && (
                <Pressable
                  accessibilityRole="button"
                  onPress={clearFilters}
                  style={({ pressed }) => [
                    s.emptyAction,
                    pressed && workspaceStyles.pressed,
                  ]}
                >
                  <Text style={s.emptyActionLabel}>Clear filters</Text>
                </Pressable>
              )}
            </View>
          </View>
        )}
        {!showOverview && !searchText && (
          <FarmButton title="List your produce" onPress={openForm} />
        )}
      </View>

      {showOverview && (
        <MarketTransport
          onPress={() => router.navigate(serviceRoute("Transport"))}
        />
      )}

      <DashboardModal
        title={panelTitle}
        visible={
          showForm || showPrices || showFilters || Boolean(selectedListing)
        }
        onClose={closePanel}
      >
        {showForm ? (
          <MarketListingForm
            name={name}
            quantity={quantity}
            price={price}
            category={category}
            error={error}
            setName={setName}
            setQuantity={setQuantity}
            setPrice={setPrice}
            setCategory={setCategory}
            clearError={() => setError(null)}
            saveListing={saveListing}
          />
        ) : showFilters ? (
          <CategoryChips
            categories={browseCategories}
            selected={filter}
            onSelect={(value) => {
              setFilter(value);
              closePanel();
            }}
          />
        ) : showPrices ? (
          <MarketPricesPanel stackedTrend={stackedTrend} />
        ) : selectedListing ? (
          <MarketListingDetails listing={selectedListing} />
        ) : null}
      </DashboardModal>
    </DashboardPage>
  );
}
