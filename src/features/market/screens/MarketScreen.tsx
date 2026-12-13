import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Keyboard, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppInput } from "@/components/ui/AppInput";
import {
  DashboardModal,
  DashboardPage,
  dashboardPageMaxWidth,
} from "@/features/dashboard/components/DashboardUI";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { FarmToolbar } from "@/features/dashboard/components/FarmWorkspaceUI";
import { useDemoFarm } from "@/features/dashboard/demo-store";
import { serviceRoute } from "@/features/dashboard/home-content";
import { farmColors as c } from "@/features/dashboard/theme";

import {
  MarketCategoryRail,
  MarketMasthead,
  MarketManagementLinks,
  MarketWorkflowLinks,
  MarketSectionHeading,
  MarketTransport,
} from "../components/MarketBrowse";
import { MarketListingCard } from "../components/MarketListingCard";
import {
  CategoryChips,
  MarketListingDetails,
  MarketPricesPanel,
  MarketShortlist,
} from "../components/MarketPanels";
import { MarketPriceRibbon } from "../components/MarketPriceTrend";
import { MarketSellForm } from "../components/MarketSellForm";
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
  const {
    create,
    bulk,
    panel: requestedPanel,
  } = useLocalSearchParams<{
    create?: string;
    bulk?: string;
    panel?: string;
  }>();
  const { tasks, listings, addListing, savedListingIds, toggleSavedListing } =
    useDemoFarm();
  const { width, fontScale } = useWindowDimensions();
  const { left, right } = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState(allProduce);
  const [showAll, setShowAll] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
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
  const bulkForm = create === "1" && bulk === "1";
  const selectedListing =
    panel && typeof panel === "object"
      ? listings.find((listing) => listing.id === panel.listingId)
      : undefined;
  const showPrices =
    (panel === "prices" || requestedPanel === "prices") && !showForm;
  const showFilters = panel === "filters" && !showForm;
  const showShortlist = panel === "shortlist" && !showForm;
  const panelTitle = showForm
    ? bulkForm
      ? "Create bulk listing"
      : "Sell products"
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
    Keyboard.dismiss();
    setPanel("create");
  }

  function openFilters() {
    Keyboard.dismiss();
    setPanel("filters");
  }

  function closePanel() {
    setPanel(null);
    if (create === "1" || requestedPanel === "prices") {
      router.setParams({
        create: undefined,
        bulk: undefined,
        panel: undefined,
      });
    }
  }

  function openWorkflow(section: string) {
    Keyboard.dismiss();
    router.navigate({
      pathname: "/(tabs)/trade/[section]",
      params: { section },
    });
  }

  async function publishListing(listing: Parameters<typeof addListing>[0]) {
    await addListing(listing);
    clearFilters();
    setNotice(
      listing.bulk
        ? "Bulk listing published on this device."
        : "Listing published on this device.",
    );
    closePanel();
  }

  return (
    <DashboardPage
      compact
      animateEntrance={false}
      contentSpacing={marketContentSpacing}
    >
      <FarmToolbar title="FarmEase" pendingCount={pendingCount} />

      <FarmReveal>
        <MarketMasthead
          inventoryCount={listings.length}
          savedCount={savedListings.length}
          compact={fontScale > 1.25 || pageWidth < 273}
          onCreate={openForm}
          onShortlist={openShortlist}
          onPrices={() => setPanel("prices")}
        />
      </FarmReveal>

      <MarketWorkflowLinks
        compact={pageWidth < 265 || fontScale > 1.25}
        onOpen={openWorkflow}
      />

      <View style={s.searchRow}>
        <AppInput
          accessibilityLabel="Search listings"
          placeholder="Search produce"
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          onSubmitEditing={Keyboard.dismiss}
          containerStyle={s.search}
          frameStyle={s.searchFrame}
          leading={<FarmIcon name="search" size={19} color={c.forest} />}
          trailing={
            query.length > 0 ? (
              <FarmPressable
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                onPress={() => setQuery("")}
                style={s.clearSearch}
              >
                <FarmIcon name="close" size={17} color={c.forest} />
              </FarmPressable>
            ) : undefined
          }
        />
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

      <FarmReveal delay={55}>
        <MarketCategoryRail
          categories={browseCategories}
          selected={filter}
          onSelect={(choice) => {
            Keyboard.dismiss();
            setFilter(filter === choice ? allProduce : choice);
          }}
        />
      </FarmReveal>

      <View style={s.section}>
        <MarketSectionHeading
          title={showOverview ? "Featured produce" : "Produce listings"}
          detail={
            hasFilters
              ? `${visibleListings.length} ${visibleListings.length === 1 ? "match" : "matches"}${filter === allProduce ? "" : ` · ${filter}`}`
              : undefined
          }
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
        {notice && (
          <FarmReveal>
            <Text accessibilityLiveRegion="polite" style={s.notice}>
              {notice}
            </Text>
          </FarmReveal>
        )}
        {displayedListings.length ? (
          <View style={s.listingGrid}>
            {displayedListings.map((listing, index) => (
              <FarmReveal
                key={listing.id}
                animateLayout
                delay={Math.min(index, columns - 1) * 55}
                style={{ width: listingWidth }}
              >
                <MarketListingCard
                  listing={listing}
                  saved={savedListingIds.includes(listing.id)}
                  onToggleSaved={() => toggleSavedListing(listing.id)}
                  onPress={() => {
                    Keyboard.dismiss();
                    setPanel({ listingId: listing.id });
                  }}
                />
              </FarmReveal>
            ))}
          </View>
        ) : (
          <FarmReveal style={s.empty}>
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
            </View>
          </FarmReveal>
        )}
      </View>

      {showOverview && (
        <FarmReveal delay={105}>
          <MarketPriceRibbon onPress={() => setPanel("prices")} />
        </FarmReveal>
      )}

      <MarketManagementLinks onOpen={openWorkflow} />

      {showOverview && (
        <FarmReveal delay={140}>
          <MarketTransport
            onPress={() => router.navigate(serviceRoute("Transport"))}
          />
        </FarmReveal>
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
        compact
      >
        {showForm ? (
          <MarketSellForm
            key={bulkForm ? "bulk" : "direct"}
            bulk={bulkForm}
            initialCategory={filter === allProduce ? "Grains" : filter}
            onPublish={publishListing}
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
