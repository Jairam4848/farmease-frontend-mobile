import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Keyboard,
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
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { FarmToolbar } from "@/features/dashboard/components/FarmWorkspaceUI";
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
  MarketShortlist,
} from "../components/MarketPanels";
import { MarketTrend } from "../components/MarketPriceTrend";
import { allProduce, marketCategories } from "../market-content";
import {
  listingGap,
  marketContentSpacing,
  marketStyles as s,
} from "../market-styles";

type Panel =
  | "create"
  | "filters"
  | "prices"
  | "shortlist"
  | { listingId: string; fromShortlist?: boolean }
  | null;
const browseCategories = [allProduce, ...marketCategories];

export function MarketScreen() {
  const { create } = useLocalSearchParams<{ create?: string }>();
  const { tasks, listings, addListing, savedListingIds, toggleSavedListing } =
    useDemoFarm();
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
  const savedListings = listings.filter((listing) =>
    savedListingIds.includes(listing.id),
  );
  const showForm = panel === "create" || create === "1";
  const selectedListing =
    panel && typeof panel === "object"
      ? listings.find((listing) => listing.id === panel.listingId)
      : undefined;
  const showPrices = panel === "prices" && !showForm;
  const showFilters = panel === "filters" && !showForm;
  const showShortlist = panel === "shortlist" && !showForm;
  const panelTitle = showForm
    ? "List your produce"
    : showPrices
      ? "Sample market prices"
      : showFilters
        ? "Filter listings"
        : showShortlist
          ? "Produce shortlist"
          : (selectedListing?.name ?? "");

  const pageWidth = Math.max(
    0,
    Math.min(width - left - right, dashboardPageMaxWidth) -
      2 * marketContentSpacing.horizontalPadding,
  );
  const columns =
    pageWidth >= 480 && fontScale <= 1.2
      ? 3
      : pageWidth >= 275 && fontScale <= 1.35
        ? 2
        : 1;
  const displayedListings = showOverview
    ? visibleListings.slice(0, Math.max(2, columns))
    : visibleListings;
  const listingWidth = Math.floor(
    (pageWidth - (columns - 1) * listingGap) / columns,
  );
  const categoryWidth = Math.max(
    Math.ceil(84 * Math.max(1, fontScale)),
    Math.floor(pageWidth / 5.7),
  );
  const stackedTrend = pageWidth < 275 || fontScale > 1.32;

  function clearFilters() {
    setQuery("");
    setFilter(allProduce);
  }

  function openShortlist() {
    Keyboard.dismiss();
    setPanel("shortlist");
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
        title="Market"
        subtitle="Produce exchange"
        pendingCount={pendingCount}
      />

      <View style={s.searchRow}>
        <View style={s.search}>
          <FarmIcon name="search" size={19} color={c.forest} />
          <TextInput
            accessibilityLabel="Search listings"
            placeholder="Search produce"
            placeholderTextColor={c.muted}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={Keyboard.dismiss}
            style={s.searchInput}
          />
          {query.length > 0 && (
            <FarmPressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery("")}
              style={s.clearSearch}
            >
              <FarmIcon name="close" size={17} color={c.forest} />
            </FarmPressable>
          )}
        </View>
        <FarmPressable
          accessibilityRole="button"
          accessibilityLabel="Filter listings"
          onPress={openFilters}
          style={[
            s.filterButton,
            filter !== allProduce && s.filterButtonSelected,
          ]}
        >
          <FarmIcon name="filters" size={20} color={c.forest} />
        </FarmPressable>
      </View>

      {showOverview && (
        <FarmReveal>
          <SellerBanner
            expanded={fontScale > 1.22 || pageWidth < 275}
            onCreate={openForm}
          />
        </FarmReveal>
      )}

      <FarmPressable
        accessibilityRole="button"
        accessibilityLabel={`Produce shortlist, ${savedListings.length} saved`}
        onPress={openShortlist}
        style={s.shortlist}
      >
        <FarmIcon name="market" size={19} color={c.clay} />
        <Text style={s.shortlistLabel}>Your shortlist</Text>
        <Text style={s.shortlistCount}>{savedListings.length} saved</Text>
        <FarmIcon name="forward" size={16} color={c.clay} />
      </FarmPressable>

      {!searchText && (
        <FarmReveal style={s.section}>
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
        </FarmReveal>
      )}

      <View style={s.section}>
        <MarketSectionHeading
          title={showOverview ? "Featured produce" : "Produce listings"}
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
          <FarmReveal>
            <Text accessibilityLiveRegion="polite" style={s.notice}>
              {notice}
            </Text>
          </FarmReveal>
        )}
        {displayedListings.length ? (
          <View style={s.listingGrid}>
            {displayedListings.map((listing) => (
              <FarmReveal
                key={listing.id}
                animateLayout
                style={{ width: listingWidth }}
              >
                <MarketListingCard
                  listing={listing}
                  onPress={() => {
                    Keyboard.dismiss();
                    setPanel({ listingId: listing.id });
                  }}
                />
              </FarmReveal>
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
                <FarmPressable
                  accessibilityRole="button"
                  onPress={clearFilters}
                  style={s.emptyAction}
                >
                  <Text style={s.emptyActionLabel}>Clear filters</Text>
                </FarmPressable>
              )}
            </View>
          </View>
        )}
        {!showOverview && !searchText && (
          <FarmButton title="List your produce" onPress={openForm} />
        )}
      </View>

      {showOverview && (
        <FarmReveal style={s.section}>
          <MarketSectionHeading
            title="Price watch"
            icon="trend"
            action="All prices"
            onAction={() => setPanel("prices")}
          />
          <MarketTrend
            stacked={stackedTrend}
            onPress={() => setPanel("prices")}
          />
        </FarmReveal>
      )}

      {showOverview && (
        <MarketTransport
          onPress={() => router.navigate(serviceRoute("Transport"))}
        />
      )}

      <DashboardModal
        title={panelTitle}
        visible={
          showForm ||
          showPrices ||
          showFilters ||
          showShortlist ||
          Boolean(selectedListing)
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
        ) : showShortlist ? (
          <MarketShortlist
            listings={savedListings}
            onBrowse={closePanel}
            onSelect={(listingId) =>
              setPanel({ listingId, fromShortlist: true })
            }
          />
        ) : selectedListing ? (
          <MarketListingDetails
            listing={selectedListing}
            saved={savedListingIds.includes(selectedListing.id)}
            onToggleSaved={() => toggleSavedListing(selectedListing.id)}
            onBack={
              panel && typeof panel === "object" && panel.fromShortlist
                ? () => setPanel("shortlist")
                : undefined
            }
          />
        ) : null}
      </DashboardModal>
    </DashboardPage>
  );
}
