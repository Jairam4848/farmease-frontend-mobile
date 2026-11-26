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
} from "../components/DashboardUI";
import { FarmIcon } from "../components/FarmIcon";
import {
  FarmToolbar,
  WorkspaceAction,
  WorkspaceHeading,
  workspaceStyles,
} from "../components/FarmWorkspaceUI";
import { useDemoFarm } from "../demo-store";
import {
  farmRoute,
  featureDetails,
  marketPrices,
  marketRoute,
  quickAccess,
  type FeatureDetail,
} from "../home-content";
import { farmColors as c, formatRupees } from "../theme";

const farmPhoto = require("../../../../assets/images/home/maize-field.jpg");
const featuredShortcuts = quickAccess.filter(
  ({ shortcutLabel }) => shortcutLabel,
);

type Sheet = FeatureDetail | "features" | "market";

export function DashboardScreen() {
  const { tasks } = useDemoFarm();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const { width, fontScale } = useWindowDimensions();
  const pendingCount = tasks.filter((task) => !task.done).length;
  const showFarmPhoto = width >= 350 && fontScale <= 1.2;
  const singleColumn = width < 320 || fontScale > 1.35;
  const detail =
    sheet && sheet !== "features" && sheet !== "market"
      ? featureDetails[sheet]
      : null;
  const sheetTitle =
    sheet === "features"
      ? "All shortcuts"
      : sheet === "market"
        ? "Market prices"
        : detail?.title;

  function openShortcut({ destination }: (typeof quickAccess)[number]) {
    if (typeof destination === "object" && "detail" in destination) {
      setSheet(destination.detail);
      return;
    }
    setSheet(null);
    router.navigate(destination);
  }

  return (
    <DashboardPage compact animateEntrance={false}>
      <FarmToolbar title="FarmEase" pendingCount={pendingCount} />

      <View style={s.overview}>
        <View style={s.overviewMain}>
          <View style={s.overviewCopy}>
            <Text accessibilityRole="header" style={s.overviewTitle}>
              Farm overview
            </Text>
            <Text style={s.overviewStatus}>
              {pendingCount
                ? `${pendingCount} pending ${pendingCount === 1 ? "task" : "tasks"}`
                : "Tasks up to date"}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.navigate(farmRoute)}
              style={({ pressed }) => [
                s.overviewAction,
                pressed && workspaceStyles.pressed,
              ]}
            >
              <Text style={s.overviewActionLabel}>Open My Farm</Text>
              <FarmIcon name="forward" size={15} color={c.forest} />
            </Pressable>
          </View>
          {showFarmPhoto && (
            <Image
              source={farmPhoto}
              contentFit="cover"
              contentPosition="right"
              accessible={false}
              style={s.overviewPhoto}
            />
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sample weather for Warangal, 28 degrees and mostly sunny"
          onPress={() => setSheet("weather")}
          style={({ pressed }) => [
            s.weather,
            pressed && workspaceStyles.pressed,
          ]}
        >
          <View style={s.weatherIcon}>
            <FarmIcon name="forecast" size={21} color={c.forest} />
          </View>
          <View style={s.weatherCopy}>
            <Text style={s.rowTitle}>Warangal</Text>
            <Text style={s.rowMeta}>Sample forecast</Text>
          </View>
          <Text style={s.weatherValue}>28°</Text>
          <FarmIcon name="chevron" size={16} color={c.forest} />
        </Pressable>
      </View>

      <View style={s.section}>
        <WorkspaceHeading
          title="Quick actions"
          action="All shortcuts"
          onAction={() => setSheet("features")}
        />
        <View style={s.shortcutGrid}>
          {featuredShortcuts.map((item) => (
            <Pressable
              key={item.label}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              onPress={() => openShortcut(item)}
              style={({ pressed }) => [
                s.shortcut,
                singleColumn && s.shortcutFull,
                pressed && workspaceStyles.pressed,
              ]}
            >
              <View
                style={[s.shortcutIcon, { backgroundColor: item.background }]}
              >
                <FarmIcon name={item.icon} color={c.forest} size={21} />
              </View>
              <Text style={s.shortcutLabel}>{item.shortcutLabel}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={s.section}>
        <WorkspaceHeading
          title="Market prices"
          action="View prices"
          onAction={() => setSheet("market")}
        />
        <View style={workspaceStyles.list}>
          {marketPrices.slice(0, 2).map((item, index) => (
            <Pressable
              key={item.crop}
              accessibilityRole="button"
              accessibilityLabel={`${item.crop}, ${formatRupees(item.price)} per tonne, up ${item.change} percent. View sample prices.`}
              onPress={() => setSheet("market")}
              style={({ pressed }) => [
                s.marketRow,
                index > 0 && s.divider,
                pressed && workspaceStyles.pressed,
              ]}
            >
              <Image
                source={item.image}
                contentFit="cover"
                accessible={false}
                style={s.cropPhoto}
              />
              <View style={s.marketCopy}>
                <Text style={s.rowTitle}>{item.crop}</Text>
                <Text style={s.rowMeta}>Sample · per tonne</Text>
              </View>
              <View style={s.marketAmount}>
                <Text style={s.marketPrice}>{formatRupees(item.price)}</Text>
                <Text style={s.marketChange}>↑ {item.change}%</Text>
              </View>
            </Pressable>
          ))}
          <WorkspaceAction
            icon="plus"
            title="List your harvest"
            detail="Create a demo listing"
            tone={c.peach}
            divider
            onPress={() =>
              router.navigate({
                pathname: marketRoute,
                params: { create: "1" },
              })
            }
          />
        </View>
      </View>

      <DashboardModal
        title={sheetTitle ?? ""}
        visible={sheet !== null}
        onClose={() => setSheet(null)}
      >
        {sheet === "features" && (
          <>
            <View style={workspaceStyles.list}>
              {quickAccess.map((item, index) => (
                <WorkspaceAction
                  key={item.label}
                  icon={item.icon}
                  title={item.label}
                  tone={item.background}
                  divider={index > 0}
                  onPress={() => openShortcut(item)}
                />
              ))}
            </View>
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
            <Text style={s.sheetCopy}>
              Sample prices and percentage changes per tonne.
            </Text>
            <View style={workspaceStyles.list}>
              {marketPrices.map((item, index) => (
                <View
                  key={item.crop}
                  style={[s.marketRow, index > 0 && s.divider]}
                >
                  <Image
                    source={item.image}
                    contentFit="cover"
                    accessible={false}
                    style={s.cropPhoto}
                  />
                  <Text style={[s.rowTitle, s.marketCopy]}>{item.crop}</Text>
                  <View style={s.marketAmount}>
                    <Text style={s.marketPrice}>
                      {formatRupees(item.price)}
                    </Text>
                    <Text style={s.marketChange}>↑ {item.change}%</Text>
                  </View>
                </View>
              ))}
            </View>
            <FarmButton
              title="Open Marketplace"
              onPress={() => {
                setSheet(null);
                router.navigate(marketRoute);
              }}
            />
          </>
        )}
        {detail && <Text style={s.sheetCopy}>{detail.message}</Text>}
        {sheet === "weather" && (
          <View style={workspaceStyles.list}>
            <View style={s.weatherDetail}>
              <FarmIcon name="sun" size={21} color={c.forest} />
              <View style={s.weatherCopy}>
                <Text style={s.rowTitle}>Today · 28°</Text>
                <Text style={s.rowMeta}>Mostly sunny</Text>
              </View>
            </View>
            <View style={[s.weatherDetail, s.divider]}>
              <FarmIcon name="forecast" size={21} color={c.forest} />
              <View style={s.weatherCopy}>
                <Text style={s.rowTitle}>Tomorrow · 27° / 34°</Text>
              </View>
            </View>
          </View>
        )}
        {detail && "action" in detail && (
          <FarmButton
            title={detail.action}
            onPress={() => {
              setSheet(null);
              router.navigate(detail.href);
            }}
          />
        )}
      </DashboardModal>
    </DashboardPage>
  );
}

const s = StyleSheet.create({
  overview: {
    backgroundColor: c.forest,
    borderRadius: 22,
    padding: 10,
    gap: 9,
  },
  overviewMain: {
    flexDirection: "row",
    alignItems: "stretch",
    padding: 6,
    gap: 10,
  },
  overviewCopy: {
    flex: 1,
    alignItems: "flex-start",
    gap: 4,
    paddingVertical: 4,
  },
  overviewTitle: { color: c.paper, fontSize: 13, fontWeight: "600" },
  overviewStatus: {
    color: c.white,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.55,
  },
  overviewAction: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: 13,
    backgroundColor: c.lime,
    paddingHorizontal: 11,
    paddingVertical: 7,
    marginTop: 6,
    minHeight: 44,
    maxWidth: "100%",
    gap: 6,
  },
  overviewActionLabel: {
    flexShrink: 1,
    color: c.forest,
    fontSize: 13,
    fontWeight: "800",
  },
  overviewPhoto: { width: "31%", borderRadius: 13, backgroundColor: c.ink },
  weather: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 59,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: c.sage,
  },
  weatherIcon: {
    width: 35,
    height: 35,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.white,
  },
  weatherCopy: { flex: 1, gap: 2 },
  weatherValue: { fontSize: 20, fontWeight: "800", color: c.forest },
  weatherDetail: {
    minHeight: 54,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  section: { gap: 5 },
  shortcutGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  shortcut: {
    flexDirection: "row",
    flexBasis: "46%",
    flexGrow: 1,
    alignItems: "center",
    gap: 9,
    minHeight: 63,
    padding: 9,
    backgroundColor: c.white,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 15,
  },
  shortcutFull: { flexBasis: "100%" },
  shortcutIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  shortcutLabel: { flex: 1, color: c.ink, fontSize: 13, fontWeight: "700" },
  marketRow: {
    minHeight: 65,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
  },
  divider: { borderTopWidth: 1, borderColor: c.line },
  cropPhoto: {
    width: 47,
    height: 43,
    borderRadius: 10,
    backgroundColor: c.sage,
  },
  marketCopy: { flex: 1, gap: 2 },
  rowTitle: { color: c.ink, fontSize: 14, fontWeight: "800" },
  rowMeta: { color: c.forest, fontSize: 12 },
  marketAmount: { alignItems: "flex-end", maxWidth: "42%", gap: 2 },
  marketPrice: {
    color: c.ink,
    fontSize: 14,
    fontWeight: "800",
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  marketChange: { color: c.forest, fontSize: 12, fontWeight: "700" },
  sheetCopy: { color: c.ink, fontSize: 14, lineHeight: 21 },
});
