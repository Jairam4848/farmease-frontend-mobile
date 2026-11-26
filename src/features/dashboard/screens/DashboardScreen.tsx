import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import {
  DashboardModal,
  DashboardPage,
  FarmButton,
  compactDashboardHorizontalPadding,
  dashboardStyles,
} from "../components/DashboardUI";
import { FarmIcon } from "../components/FarmIcon";
import { useDemoFarm } from "../demo-store";
import {
  featureDetails,
  marketPrices,
  marketRoute,
  quickAccess,
  serviceRoute,
  type FeatureDetail,
} from "../home-content";
import { farmColors as c, formatRupees } from "../theme";

const heroImage = require("../../../../assets/images/home/maize-field.jpg");
const avatarImage = require("../../../../assets/images/home/farmer.jpg");
const protectionImage = require("../../../../assets/images/home/crop-protection.jpg");
const heroShade = {
  uri: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><defs><linearGradient id="shade"><stop stop-color="${c.paper}" stop-opacity=".97"/><stop offset=".68" stop-color="${c.paper}" stop-opacity=".83"/><stop offset="1" stop-color="${c.paper}" stop-opacity="0"/></linearGradient></defs><rect width="100" height="100" fill="url(#shade)"/></svg>`,
  )}`,
};
const quickAccessGap = 4;
const tileHorizontalPadding = 1;
const quickAccessLabelWidth = 63;

type Sheet = FeatureDetail | "features" | "market";

function SectionHeading({
  title,
  action,
  onPress,
}: {
  title: string;
  action: string;
  onPress: () => void;
}) {
  return (
    <View style={s.sectionHeading}>
      <Text accessibilityRole="header" style={s.sectionTitle}>
        {title}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [s.textAction, pressed && s.pressed]}
      >
        <Text style={s.textActionLabel}>{action}</Text>
        <FarmIcon name="forward" color={c.clay} size={15} />
      </Pressable>
    </View>
  );
}

export function DashboardScreen() {
  const { tasks } = useDemoFarm();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const { width, fontScale } = useWindowDimensions();
  const pendingCount = tasks.filter((task) => !task.done).length;
  const quickAccessWidth = width - 2 * compactDashboardHorizontalPadding;
  const fiveColumnLabelWidth =
    (quickAccessWidth - 4 * quickAccessGap) / 5 - 2 * tileHorizontalPadding;
  const columns =
    fontScale > 1.6
      ? 2
      : fiveColumnLabelWidth >= quickAccessLabelWidth * fontScale
        ? 5
        : 3;
  const marketColumns = fontScale > 1.3 || width < 336 ? 2 : 4;
  const expandWeather = fontScale > 1.5 || width < 300;
  const expandHero = fontScale > 1.2;
  const details =
    sheet && sheet !== "features" && sheet !== "market"
      ? featureDetails[sheet]
      : null;
  const sheetTitle =
    sheet === "features"
      ? "Explore Features"
      : sheet === "market"
        ? "Market Price Trend"
        : details?.title;

  function openShortcut({ destination }: (typeof quickAccess)[number]) {
    if (typeof destination === "object" && "detail" in destination) {
      setSheet(destination.detail);
      return;
    }
    setSheet(null);
    router.navigate(destination);
  }

  return (
    <DashboardPage compact>
      <View style={s.topGroup}>
        <View style={s.header}>
          <View style={s.brand}>
            <View style={s.brandMark}>
              <FarmIcon name="sprout" color={c.forest} size={27} />
            </View>
            <View style={s.brandCopy}>
              <Text style={s.wordmark}>FarmEase</Text>
              <Text style={s.tagline}>Smart farming. Prosperous farmers.</Text>
            </View>
          </View>
          <View style={s.headerActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Farm reminders, ${pendingCount} pending`}
              onPress={() => router.navigate("/(tabs)/notifications")}
              style={({ pressed }) => [s.headerButton, pressed && s.pressed]}
            >
              <FarmIcon name="bell" size={22} />
              {pendingCount > 0 && (
                <View accessible={false} style={s.bellBadge}>
                  <Text style={s.bellCount}>{pendingCount}</Text>
                </View>
              )}
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open profile"
              onPress={() => router.navigate("/(tabs)/profile")}
              style={({ pressed }) => [s.headerButton, pressed && s.pressed]}
            >
              <Image
                source={avatarImage}
                style={s.avatar}
                contentFit="cover"
                accessible={false}
              />
            </Pressable>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sample weather for Warangal, Telangana. Today, 28 degrees and mostly sunny. Tomorrow, 27 to 34 degrees."
          onPress={() => setSheet("weather")}
          style={({ pressed }) => [
            s.weather,
            expandWeather && s.weatherStack,
            pressed && s.pressed,
          ]}
        >
          <View style={s.weatherItem}>
            <FarmIcon name="sun" color={c.clay} size={26} />
            <View style={s.weatherCopy}>
              <Text style={s.temperature}>28°</Text>
              <Text style={s.weatherNote}>Mostly sunny</Text>
            </View>
          </View>
          <View style={[s.weatherItem, !expandWeather && s.weatherLocation]}>
            <FarmIcon name="pin" color={c.forest} size={17} />
            <View style={s.weatherCopy}>
              <Text style={s.weatherLabel}>Warangal</Text>
              <Text style={s.weatherNote}>Telangana</Text>
            </View>
          </View>
          <View style={s.weatherItem}>
            <FarmIcon name="forecast" color={c.clay} size={23} />
            <View style={s.weatherCopy}>
              <Text style={s.weatherLabel}>Tomorrow</Text>
              <Text style={s.weatherNote}>27° / 34°</Text>
            </View>
          </View>
          <Text style={s.weatherSample}>Sample forecast</Text>
        </Pressable>

        <View style={[s.hero, expandHero && s.heroExpanded]}>
          <Image
            source={heroImage}
            style={expandHero ? s.heroExpandedImage : StyleSheet.absoluteFill}
            contentFit="cover"
            contentPosition="right"
            accessible={false}
          />
          {!expandHero && (
            <View pointerEvents="none" style={s.heroShade}>
              <Image
                source={heroShade}
                style={StyleSheet.absoluteFill}
                contentFit="fill"
                accessible={false}
              />
            </View>
          )}
          <View style={[s.heroCopy, expandHero && s.heroExpandedCopy]}>
            <Text accessibilityRole="header" style={s.heroTitle}>
              Grow Better,{"\n"}Earn More
            </Text>
            <Text style={s.heroSubtitle}>Your complete farming companion</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setSheet("features")}
              style={({ pressed }) => [s.heroButton, pressed && s.pressed]}
            >
              <Text style={s.heroButtonLabel}>Explore Features</Text>
              <FarmIcon name="forward" size={15} color={c.white} />
            </Pressable>
          </View>
        </View>
      </View>

      <View style={s.section}>
        <SectionHeading
          title="Quick Access"
          action="See All"
          onPress={() => setSheet("features")}
        />
        {Array.from(
          { length: Math.ceil(quickAccess.length / columns) },
          (_, row) => (
            <View key={row} style={[s.tileRow, s.quickAccessRow]}>
              {quickAccess
                .slice(row * columns, (row + 1) * columns)
                .map((item) => (
                  <Pressable
                    key={item.label}
                    accessibilityRole="button"
                    onPress={() => openShortcut(item)}
                    style={({ pressed }) => [
                      s.tile,
                      { backgroundColor: item.background },
                      pressed && s.pressed,
                    ]}
                  >
                    <FarmIcon name={item.icon} color={item.color} size={24} />
                    <Text style={s.tileLabel}>{item.label}</Text>
                  </Pressable>
                ))}
              {quickAccess.length - row * columns < columns &&
                Array.from(
                  { length: columns - (quickAccess.length % columns) },
                  (_, index) => <View key={index} style={s.tileSpacer} />,
                )}
            </View>
          ),
        )}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Get started with crop protection and farm security"
        onPress={() => router.navigate(serviceRoute("Expert support"))}
        style={({ pressed }) => [s.protection, pressed && s.pressed]}
      >
        <View style={s.protectionMain}>
          <View style={s.shield}>
            <FarmIcon name="shield" color={c.forest} size={25} />
          </View>
          <View style={s.protectionCopy}>
            <Text style={s.protectionTitle}>
              Crop Protection &amp; Farm Security
            </Text>
            <Text style={s.protectionBody}>
              Get guidance on wildlife damage, pests and crop diseases.
            </Text>
            <View style={s.protectionAction}>
              <Text style={s.protectionActionLabel}>Get Started</Text>
              <FarmIcon name="forward" size={13} color={c.forest} />
            </View>
          </View>
        </View>
        <Image
          source={protectionImage}
          style={s.protectionImage}
          contentFit="cover"
          accessible={false}
        />
      </Pressable>

      <View style={s.section}>
        <SectionHeading
          title="Market Price Trend"
          action="View Details"
          onPress={() => setSheet("market")}
        />
        <Text style={s.marketNote}>Sample prices per tonne</Text>
        {Array.from(
          { length: marketPrices.length / marketColumns },
          (_, row) => (
            <View key={row} style={s.tileRow}>
              {marketPrices
                .slice(row * marketColumns, (row + 1) * marketColumns)
                .map((item) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`${item.crop}, ${formatRupees(item.price)} per tonne, up ${item.change} percent. View sample price details.`}
                    key={item.crop}
                    onPress={() => setSheet("market")}
                    style={({ pressed }) => [
                      s.marketCard,
                      pressed && s.pressed,
                    ]}
                  >
                    <Image
                      source={item.image}
                      style={s.marketImage}
                      contentFit="cover"
                      accessible={false}
                    />
                    <View style={s.marketInfo}>
                      <Text style={s.cropName}>{item.crop}</Text>
                      <Text style={s.price}>{formatRupees(item.price)}</Text>
                      <Text style={s.priceChange}>↑ {item.change}%</Text>
                    </View>
                  </Pressable>
                ))}
            </View>
          ),
        )}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() =>
          router.navigate({ pathname: marketRoute, params: { create: "1" } })
        }
        style={({ pressed }) => [s.announcement, pressed && s.pressed]}
      >
        <FarmIcon name="megaphone" size={24} color={c.clay} />
        <View style={s.announcementCopy}>
          <Text style={s.announcementTitle}>Sell your harvest on FarmEase</Text>
          <Text style={s.announcementBody}>
            Create a demo listing in Marketplace.
          </Text>
        </View>
        <FarmIcon name="forward" size={17} color={c.clay} />
      </Pressable>

      <DashboardModal
        title={sheetTitle ?? ""}
        visible={sheet !== null}
        onClose={() => setSheet(null)}
      >
        {sheet === "features" && (
          <>
            {quickAccess.map((item) => (
              <Pressable
                key={item.label}
                accessibilityRole="button"
                onPress={() => openShortcut(item)}
                style={({ pressed }) => [s.featureRow, pressed && s.pressed]}
              >
                <FarmIcon name={item.icon} color={item.color} />
                <Text style={s.featureLabel}>{item.label}</Text>
                <FarmIcon name="forward" size={17} />
              </Pressable>
            ))}
            <FarmButton
              title="See all farm services"
              onPress={() => {
                setSheet(null);
                router.navigate("/(tabs)/services");
              }}
            />
          </>
        )}
        {sheet === "market" && (
          <>
            <Text style={dashboardStyles.body}>
              Illustrative prices per tonne and percentage changes. Live market
              rates are unavailable in this demo.
            </Text>
            {marketPrices.map((item) => (
              <View key={item.crop} style={[s.featureRow, s.marketDetailRow]}>
                <Text style={s.featureLabel}>{item.crop}</Text>
                <Text style={s.price}>{formatRupees(item.price)}</Text>
                <Text style={s.priceChange}>↑ {item.change}%</Text>
              </View>
            ))}
            <FarmButton
              title="Open Marketplace"
              onPress={() => {
                setSheet(null);
                router.navigate(marketRoute);
              }}
            />
          </>
        )}
        {details && <Text style={dashboardStyles.body}>{details.message}</Text>}
        {details && "action" in details && (
          <FarmButton
            title={details.action}
            onPress={() => {
              setSheet(null);
              router.navigate(details.href);
            }}
          />
        )}
      </DashboardModal>
    </DashboardPage>
  );
}

const s = StyleSheet.create({
  topGroup: { gap: 10 },
  header: { flexDirection: "row", alignItems: "center", gap: 8 },
  brand: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  brandMark: {
    width: 40,
    height: 40,
    borderRadius: 15,
    backgroundColor: c.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  brandCopy: { flex: 1, gap: 1 },
  wordmark: {
    color: c.forest,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.7,
  },
  tagline: { color: c.ink, fontSize: 10, fontWeight: "500" },
  headerActions: { flexDirection: "row", alignItems: "center" },
  headerButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  bellBadge: {
    position: "absolute",
    top: 1,
    right: 3,
    minWidth: 15,
    minHeight: 15,
    borderRadius: 10,
    paddingHorizontal: 3,
    backgroundColor: c.error,
    alignItems: "center",
    justifyContent: "center",
  },
  bellCount: { color: c.white, fontSize: 9, fontWeight: "700" },
  avatar: { width: 37, height: 37, borderRadius: 19, backgroundColor: c.sage },
  weather: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.sage,
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  weatherStack: { flexDirection: "column", alignItems: "stretch" },
  weatherItem: { flex: 1, flexDirection: "row", alignItems: "center", gap: 5 },
  weatherCopy: { flexShrink: 1 },
  weatherLocation: {
    borderLeftWidth: 1,
    borderLeftColor: c.line,
    paddingLeft: 7,
  },
  weatherLabel: { fontSize: 11, fontWeight: "700", color: c.ink },
  temperature: { fontSize: 19, fontWeight: "800", color: c.forest },
  weatherNote: { color: c.ink, fontSize: 10 },
  weatherSample: { width: "100%", color: c.ink, fontSize: 9 },
  hero: {
    minHeight: 170,
    overflow: "hidden",
    borderRadius: 20,
    backgroundColor: c.sage,
    justifyContent: "center",
  },
  heroExpanded: { justifyContent: "flex-start" },
  heroExpandedImage: { width: "100%", height: 130 },
  heroShade: { position: "absolute", top: 0, bottom: 0, left: 0, width: "69%" },
  heroCopy: { width: "63%", padding: 14, gap: 7, alignItems: "flex-start" },
  heroExpandedCopy: { width: "100%" },
  heroTitle: {
    color: c.forest,
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -0.7,
  },
  heroSubtitle: {
    color: c.ink,
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 16,
  },
  heroButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
    borderRadius: 22,
    backgroundColor: c.clay,
    paddingHorizontal: 12,
    paddingVertical: 6,
    maxWidth: "100%",
  },
  heroButtonLabel: {
    color: c.white,
    fontSize: 12,
    fontWeight: "700",
    flexShrink: 1,
  },
  pressed: { opacity: 0.72 },
  section: { gap: 7 },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  sectionTitle: {
    color: c.ink,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.4,
    flex: 1,
  },
  textAction: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
    maxWidth: "44%",
  },
  textActionLabel: {
    color: c.clay,
    fontSize: 12,
    fontWeight: "700",
    flexShrink: 1,
  },
  tileRow: { flexDirection: "row", gap: 6 },
  quickAccessRow: { gap: quickAccessGap },
  tile: {
    flex: 1,
    minHeight: 72,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    borderRadius: 14,
    paddingVertical: 7,
    paddingHorizontal: tileHorizontalPadding,
  },
  tileSpacer: { flex: 1 },
  tileLabel: {
    color: c.ink,
    fontSize: 10,
    fontWeight: "700",
    lineHeight: 13,
    textAlign: "center",
  },
  protection: {
    flexDirection: "row",
    backgroundColor: c.sage,
    borderRadius: 17,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: c.line,
  },
  protectionMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 10,
    gap: 7,
  },
  shield: {
    borderRadius: 12,
    backgroundColor: c.lime,
    width: 36,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  protectionCopy: { flex: 1, gap: 3 },
  protectionTitle: { color: c.forest, fontSize: 13, fontWeight: "800" },
  protectionBody: { color: c.ink, fontSize: 11 },
  protectionAction: {
    marginTop: 2,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  protectionActionLabel: {
    color: c.forest,
    fontSize: 11,
    fontWeight: "800",
    flexShrink: 1,
  },
  protectionImage: { width: "29%", alignSelf: "stretch" },
  marketNote: { color: c.ink, fontSize: 10, marginTop: -5 },
  marketCard: {
    flex: 1,
    backgroundColor: c.white,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 14,
    overflow: "hidden",
  },
  marketImage: { width: "100%", aspectRatio: 1.7, backgroundColor: c.peach },
  marketInfo: {
    paddingHorizontal: 2,
    paddingVertical: 5,
    gap: 2,
    alignItems: "center",
  },
  cropName: {
    color: c.ink,
    fontSize: 10,
    fontWeight: "600",
    textAlign: "center",
  },
  price: {
    color: c.ink,
    fontSize: 12,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  },
  priceChange: {
    color: c.forest,
    fontSize: 10,
    fontWeight: "700",
    textAlign: "center",
  },
  announcement: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 10,
    borderRadius: 15,
    backgroundColor: c.peach,
  },
  announcementCopy: { flex: 1, gap: 2 },
  announcementTitle: { color: c.ink, fontSize: 12, fontWeight: "800" },
  announcementBody: { color: c.ink, fontSize: 10 },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    minHeight: 44,
    padding: 8,
    borderRadius: 12,
    backgroundColor: c.white,
  },
  featureLabel: { color: c.ink, fontSize: 14, fontWeight: "600", flex: 1 },
  marketDetailRow: { flexWrap: "wrap" },
});
