import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";

import {
  DashboardModal,
  DashboardPage,
  FarmButton,
} from "../components/DashboardUI";
import { FarmIcon } from "../components/FarmIcon";
import { FarmPressable, FarmReveal } from "../components/FarmMotion";
import {
  FarmToolbar,
  WorkspaceAction,
  WorkspaceHeading,
  workspaceStyles,
} from "../components/FarmWorkspaceUI";
import { TaskList } from "../components/TaskList";
import { useDemoFarm } from "../demo-store";
import {
  farmRoute,
  featureDetails,
  fieldGuides,
  marketPrices,
  marketRoute,
  quickAccess,
  type FeatureDetail,
  type FieldGuide,
} from "../home-content";
import { farmColors as c, farmSerif, formatRupees } from "../theme";

const farmPhoto = require("../../../../assets/images/home/maize-field.jpg");
const guidePhoto = require("../../../../assets/images/farm/field-irrigation.jpg");
const featuredShortcuts = quickAccess.filter(
  ({ shortcutLabel }) => shortcutLabel,
);
const pageSpacing = { horizontalPadding: 18, topPadding: 12, sectionGap: 24 };

type Sheet = FeatureDetail | "features" | "market" | "guide" | "tasks";

function PriceRows({
  items,
  onPress,
}: {
  items: typeof marketPrices;
  onPress?: () => void;
}) {
  return (
    <View style={s.priceBoard}>
      {items.map((item, index) => {
        const row = (
          <>
            <Image
              source={item.image}
              contentFit="cover"
              accessible={false}
              style={s.cropPhoto}
            />
            <View style={s.rowCopy}>
              <Text style={s.rowTitle}>{item.crop}</Text>
              <Text style={s.rowMeta}>Sample · per tonne</Text>
            </View>
            <View style={s.marketAmount}>
              <Text style={s.marketPrice}>{formatRupees(item.price)}</Text>
              <Text style={s.marketChange}>↑ {item.change}%</Text>
            </View>
          </>
        );
        const style = [s.marketRow, index > 0 && s.divider];
        return onPress ? (
          <FarmPressable
            key={item.crop}
            accessibilityRole="button"
            accessibilityLabel={`${item.crop}, ${formatRupees(item.price)} per tonne, up ${item.change} percent. View sample prices.`}
            onPress={onPress}
            style={style}
          >
            {row}
          </FarmPressable>
        ) : (
          <View key={item.crop} style={style}>
            {row}
          </View>
        );
      })}
    </View>
  );
}

export function DashboardScreen() {
  const { tasks } = useDemoFarm();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [guide, setGuide] = useState<FieldGuide | null>(null);
  const { width, fontScale } = useWindowDimensions();
  const pendingTasks = tasks.filter((task) => !task.done);
  const nextTask = pendingTasks[0];
  const singleColumn = width < 335 || fontScale > 1.3;
  const detail =
    sheet &&
    sheet !== "features" &&
    sheet !== "market" &&
    sheet !== "guide" &&
    sheet !== "tasks"
      ? featureDetails[sheet]
      : null;
  const sheetTitle =
    sheet === "features"
      ? "All shortcuts"
      : sheet === "market"
        ? "Sample market prices"
        : sheet === "guide"
          ? (guide?.title ?? "Field guide")
          : sheet === "tasks"
            ? "Next farm task"
            : detail?.title;

  function openShortcut({ destination }: (typeof quickAccess)[number]) {
    if (typeof destination === "object" && "detail" in destination) {
      setSheet(destination.detail);
      return;
    }
    setSheet(null);
    router.navigate(destination);
  }

  function closeSheet() {
    setSheet(null);
    setGuide(null);
  }

  return (
    <DashboardPage compact animateEntrance={false} contentSpacing={pageSpacing}>
      <FarmToolbar title="FarmEase" pendingCount={pendingTasks.length} />

      <FarmReveal style={s.hero}>
        <Image
          source={farmPhoto}
          contentFit="cover"
          contentPosition="center"
          accessible={false}
          style={s.heroPhoto}
        />
        <View style={s.heroCopy}>
          <View style={s.location}>
            <FarmIcon name="pin" size={15} color={c.lime} />
            <Text style={s.locationLabel}>Warangal · Demo farm</Text>
          </View>
          <Text accessibilityRole="header" style={s.heroTitle}>
            Your farm journal
          </Text>
          <Text style={s.heroBody}>
            Plan your fieldwork, follow produce prices, and find help for your
            next job.
          </Text>
          <FarmPressable
            accessibilityRole="button"
            onPress={() => router.navigate(farmRoute)}
            style={s.heroAction}
          >
            <Text style={s.heroActionLabel}>Open My Farm</Text>
            <FarmIcon name="arrow" size={16} color={c.forest} />
          </FarmPressable>
        </View>
      </FarmReveal>

      <FarmReveal style={s.section} delay={65} animateLayout>
        <WorkspaceHeading title="Today on the farm" />
        <View style={s.dailyBoard}>
          <FarmPressable
            accessibilityRole="button"
            onPress={() => setSheet("tasks")}
            style={s.dailyRow}
          >
            <View style={s.dailyIcon}>
              <FarmIcon
                name={nextTask ? "check" : "sprout"}
                size={22}
                color={c.forest}
              />
            </View>
            <FarmReveal key={nextTask?.id ?? "caught-up"} style={s.rowCopy}>
              <Text style={s.rowTitle}>
                {nextTask?.title ?? "You’re all caught up"}
              </Text>
              <Text style={s.rowMeta}>
                {nextTask
                  ? `${nextTask.crop} · ${nextTask.time}`
                  : "All farm tasks are complete"}
              </Text>
            </FarmReveal>
            <FarmIcon name="chevron" size={17} color={c.forest} />
          </FarmPressable>
          <FarmPressable
            accessibilityRole="button"
            accessibilityLabel="Sample weather for Warangal, 28 degrees and mostly sunny"
            onPress={() => setSheet("weather")}
            style={[s.dailyRow, s.divider]}
          >
            <View style={[s.dailyIcon, s.weatherIcon]}>
              <FarmIcon name="forecast" size={22} color={c.forest} />
            </View>
            <View style={s.rowCopy}>
              <Text style={s.rowTitle}>Mostly sunny</Text>
              <Text style={s.rowMeta}>Warangal · Sample forecast</Text>
            </View>
            <Text style={s.weatherValue}>28°</Text>
            <FarmIcon name="chevron" size={17} color={c.forest} />
          </FarmPressable>
        </View>
      </FarmReveal>

      <FarmReveal style={s.section} delay={120}>
        <WorkspaceHeading
          title="Quick actions"
          action="All shortcuts"
          onAction={() => setSheet("features")}
        />
        <View style={s.shortcutGrid}>
          {featuredShortcuts.map((item) => (
            <FarmPressable
              key={item.label}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              onPress={() => openShortcut(item)}
              style={[
                s.shortcut,
                { backgroundColor: item.background },
                singleColumn && s.shortcutFull,
              ]}
            >
              <FarmIcon name={item.icon} color={c.forest} size={21} />
              <Text style={s.shortcutLabel}>{item.shortcutLabel}</Text>
              <FarmIcon name="arrow" color={c.forest} size={14} />
            </FarmPressable>
          ))}
        </View>
      </FarmReveal>

      <FarmReveal style={s.section}>
        <WorkspaceHeading
          title="Market prices"
          action="View prices"
          onAction={() => setSheet("market")}
        />
        <PriceRows
          items={marketPrices.slice(0, 2)}
          onPress={() => setSheet("market")}
        />
        <FarmPressable
          accessibilityRole="button"
          style={s.listAction}
          onPress={() =>
            router.navigate({ pathname: marketRoute, params: { create: "1" } })
          }
        >
          <FarmIcon name="plus" size={19} color={c.forest} />
          <Text style={s.listActionLabel}>List your harvest</Text>
          <FarmIcon name="forward" size={17} color={c.forest} />
        </FarmPressable>
      </FarmReveal>

      <FarmReveal style={s.section}>
        <WorkspaceHeading title="Field guide" />
        <FarmPressable
          accessibilityRole="button"
          onPress={() => setSheet("guide")}
          style={s.guide}
        >
          <Image
            source={guidePhoto}
            contentFit="cover"
            accessible={false}
            style={s.guidePhoto}
          />
          <View style={s.guideCopy}>
            <Text style={s.guideTitle}>Small steps for better records</Text>
            <Text style={s.guideBody}>
              Field walks, harvest sales, and service planning.
            </Text>
            <View style={s.guideLink}>
              <Text style={s.guideLinkLabel}>Browse three guides</Text>
              <FarmIcon name="arrow" color={c.forest} size={16} />
            </View>
          </View>
        </FarmPressable>
      </FarmReveal>

      <DashboardModal
        title={sheetTitle ?? ""}
        visible={sheet !== null}
        onClose={closeSheet}
      >
        {sheet === "tasks" && (
          <>
            {nextTask ? (
              <>
                <Text style={s.sheetCopy}>
                  Mark this task when you’ve finished it.
                </Text>
                <TaskList taskId={nextTask.id} />
              </>
            ) : (
              <FarmReveal>
                <Text style={s.sheetCopy}>All farm tasks are complete.</Text>
              </FarmReveal>
            )}
            <FarmButton
              title="Open My Farm"
              onPress={() => {
                closeSheet();
                router.navigate(farmRoute);
              }}
            />
          </>
        )}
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
                closeSheet();
                router.navigate("/(tabs)/services");
              }}
            />
          </>
        )}
        {sheet === "market" && (
          <>
            <Text style={s.sheetCopy}>
              Illustrative prices and percentage changes per tonne.
            </Text>
            <PriceRows items={marketPrices} />
            <FarmButton
              title="Open Marketplace"
              onPress={() => {
                closeSheet();
                router.navigate(marketRoute);
              }}
            />
          </>
        )}
        {sheet === "guide" &&
          (guide ? (
            <FarmReveal key={guide.id} style={s.guideDetail}>
              <Text style={s.sheetCopy}>{guide.description}</Text>
              {guide.steps.map((step, index) => (
                <View key={step} style={s.guideStep}>
                  <Text style={s.stepNumber}>{index + 1}</Text>
                  <Text style={[s.sheetCopy, s.stepCopy]}>{step}</Text>
                </View>
              ))}
              <FarmButton
                title={guide.action}
                onPress={() => {
                  closeSheet();
                  router.navigate(guide.href);
                }}
              />
              <FarmPressable
                accessibilityRole="button"
                onPress={() => setGuide(null)}
                style={s.listAction}
              >
                <FarmIcon name="back" size={16} color={c.forest} />
                <Text style={s.listActionLabel}>All field guides</Text>
              </FarmPressable>
            </FarmReveal>
          ) : (
            <FarmReveal key="guide-index" style={workspaceStyles.list}>
              {fieldGuides.map((item, index) => (
                <WorkspaceAction
                  key={item.id}
                  icon={
                    item.id === "field-walk"
                      ? "leaf"
                      : item.id === "harvest"
                        ? "market"
                        : "services"
                  }
                  title={item.title}
                  detail={item.description}
                  divider={index > 0}
                  onPress={() => setGuide(item)}
                />
              ))}
            </FarmReveal>
          ))}
        {detail && <Text style={s.sheetCopy}>{detail.message}</Text>}
        {sheet === "weather" && (
          <View style={s.dailyBoard}>
            <View style={s.dailyRow}>
              <FarmIcon name="sun" size={21} color={c.forest} />
              <View style={s.rowCopy}>
                <Text style={s.rowTitle}>Today · 28°</Text>
                <Text style={s.rowMeta}>Mostly sunny</Text>
              </View>
            </View>
            <View style={[s.dailyRow, s.divider]}>
              <FarmIcon name="forecast" size={21} color={c.forest} />
              <View style={s.rowCopy}>
                <Text style={s.rowTitle}>Tomorrow · 27° / 34°</Text>
              </View>
            </View>
          </View>
        )}
        {detail && "action" in detail && (
          <FarmButton
            title={detail.action}
            onPress={() => {
              closeSheet();
              router.navigate(detail.href);
            }}
          />
        )}
      </DashboardModal>
    </DashboardPage>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: c.forest, borderRadius: 26, overflow: "hidden" },
  heroPhoto: { width: "100%", aspectRatio: 2.5, backgroundColor: c.sage },
  heroCopy: { alignItems: "flex-start", padding: 20, paddingTop: 16, gap: 8 },
  location: { flexDirection: "row", alignItems: "center", gap: 6 },
  locationLabel: {
    color: c.lime,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
    flexShrink: 1,
  },
  heroTitle: {
    color: c.white,
    fontFamily: farmSerif,
    fontSize: 37,
    letterSpacing: -1.2,
  },
  heroBody: { color: "#EDF0D8", fontSize: 14, lineHeight: 21, maxWidth: 345 },
  heroAction: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 11,
    backgroundColor: c.lime,
    maxWidth: "100%",
  },
  heroActionLabel: {
    color: c.forest,
    fontSize: 14,
    fontWeight: "700",
    flexShrink: 1,
  },
  section: { gap: 9 },
  dailyBoard: {
    backgroundColor: c.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: c.line,
    paddingHorizontal: 12,
  },
  dailyRow: {
    minHeight: 67,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dailyIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.sage,
  },
  weatherIcon: { backgroundColor: c.peach },
  weatherValue: { color: c.forest, fontFamily: farmSerif, fontSize: 25 },
  rowCopy: { flex: 1, gap: 3 },
  rowTitle: { color: c.ink, fontSize: 15, fontWeight: "700" },
  rowMeta: { color: c.muted, fontSize: 13, lineHeight: 18 },
  shortcutGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  shortcut: {
    flexDirection: "row",
    alignItems: "center",
    flexBasis: "46%",
    flexGrow: 1,
    gap: 9,
    minHeight: 53,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  shortcutFull: { flexBasis: "100%" },
  shortcutLabel: { flex: 1, color: c.ink, fontSize: 14, fontWeight: "700" },
  priceBoard: {
    backgroundColor: c.white,
    borderColor: c.line,
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 12,
  },
  marketRow: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 9,
  },
  divider: { borderTopWidth: 1, borderColor: c.line },
  cropPhoto: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: c.sage,
  },
  marketAmount: { alignItems: "flex-end", maxWidth: "45%", gap: 3 },
  marketPrice: {
    color: c.ink,
    fontSize: 16,
    fontWeight: "700",
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  marketChange: { color: c.forest, fontSize: 13, fontWeight: "600" },
  listAction: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    gap: 9,
    borderRadius: 12,
    backgroundColor: c.sage,
  },
  listActionLabel: {
    flex: 1,
    color: c.forest,
    fontSize: 14,
    fontWeight: "700",
    paddingVertical: 8,
  },
  guide: { borderRadius: 20, overflow: "hidden", backgroundColor: c.peach },
  guidePhoto: { aspectRatio: 3.3, width: "100%", backgroundColor: c.sage },
  guideCopy: { padding: 17, gap: 6 },
  guideTitle: {
    color: c.ink,
    fontFamily: farmSerif,
    fontSize: 25,
    letterSpacing: -0.4,
  },
  guideBody: { color: c.ink, fontSize: 14, lineHeight: 20 },
  guideLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  guideLinkLabel: {
    color: c.forest,
    fontSize: 14,
    fontWeight: "700",
    flexShrink: 1,
  },
  guideDetail: { gap: 12 },
  guideStep: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  stepNumber: {
    minWidth: 32,
    minHeight: 32,
    paddingHorizontal: 8,
    paddingVertical: 4,
    textAlign: "center",
    borderRadius: 8,
    backgroundColor: c.sage,
    color: c.forest,
    fontSize: 16,
    fontWeight: "700",
  },
  stepCopy: { flex: 1 },
  sheetCopy: { color: c.ink, fontSize: 15, lineHeight: 22 },
});
