import { router, type Href } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { FarmDetailsContent } from "@/features/home/components/FarmDetailsContent";
import { weatherSample } from "@/features/home/weather-content";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";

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
import { HomeFarmOverview } from "../components/HomeFarmOverview";
import {
  HomeAlerts,
  HomeFarmingAssistant,
  HomeMarketOpportunities,
  HomeQuickServices,
} from "../components/HomeFeatureSections";
import { HomeGuideCard, HomeGuidePanel } from "../components/HomeFieldGuide";
import { TaskList } from "../components/TaskList";
import { useDemoFarm } from "../demo-store";
import {
  farmActivitiesRoute,
  farmActivityDetailsRoute,
  farmRoute,
  featureDetails,
  quickAccess,
  weatherRoute,
  type FeatureDetail,
  type FieldGuide,
} from "../home-content";
import { getLocalDateKey, isTaskOnDate } from "../task-schedule";
import { farmColors as c } from "../theme";

const pageSpacing = { horizontalPadding: 18, topPadding: 12, sectionGap: 21 };

type Sheet = FeatureDetail | "features" | "guide" | "tasks" | "farm-details";

export function DashboardScreen() {
  const { account } = useOnboardingFlow();
  const { tasks } = useDemoFarm();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [guide, setGuide] = useState<FieldGuide | null>(null);
  const { width, fontScale } = useWindowDimensions();
  const pending = tasks.filter((task) => !task.done);
  const today = getLocalDateKey();
  const nextTask = pending.find((task) => isTaskOnDate(task, today, today));
  const detail =
    sheet &&
    sheet !== "features" &&
    sheet !== "guide" &&
    sheet !== "tasks" &&
    sheet !== "farm-details"
      ? featureDetails[sheet]
      : null;
  const sheetTitle =
    sheet === "features"
      ? "All shortcuts"
      : sheet === "guide"
        ? (guide?.title ?? "Field guide")
        : sheet === "tasks"
          ? "Next farm task"
          : sheet === "farm-details"
            ? "Farm details"
            : detail?.title;

  function closeSheet() {
    setSheet(null);
    setGuide(null);
  }

  function navigate(href: Href) {
    closeSheet();
    router.navigate(href);
  }

  function openShortcut({ destination }: (typeof quickAccess)[number]) {
    if (typeof destination === "object" && "detail" in destination) {
      setSheet(destination.detail);
    } else {
      navigate(destination);
    }
  }

  return (
    <DashboardPage compact animateEntrance={false} contentSpacing={pageSpacing}>
      <FarmToolbar title="FarmEase" pendingCount={pending.length} />
      <HomeFarmOverview
        parcels={account?.parcels ?? []}
        onDetails={() => setSheet("farm-details")}
      />

      <FarmReveal style={s.section} delay={65} animateLayout>
        <WorkspaceHeading
          title="Today’s activities"
          action="Calendar"
          onAction={() => router.navigate(farmActivitiesRoute)}
        />
        <View style={s.dayBoard}>
          <FarmPressable
            accessibilityRole="button"
            accessibilityHint="Opens the next task and activity calendar"
            onPress={() => {
              if (nextTask) setSheet("tasks");
              else router.navigate(farmActivitiesRoute);
            }}
            style={s.dayRow}
          >
            <View style={s.dayIcon}>
              <FarmIcon
                name={nextTask ? "clipboard" : "check"}
                size={21}
                color={c.forest}
              />
            </View>
            <FarmReveal key={nextTask?.id ?? "complete"} style={s.copy}>
              <Text style={s.title}>
                {nextTask?.title ?? "No pending tasks today"}
              </Text>
              <Text style={s.meta}>
                {nextTask
                  ? `${nextTask.crop} · ${nextTask.time}`
                  : "Open the calendar for upcoming work"}
              </Text>
            </FarmReveal>
            <FarmIcon name="chevron" size={17} color={c.forest} />
          </FarmPressable>
          <FarmPressable
            accessibilityRole="button"
            onPress={() => router.navigate(weatherRoute)}
            style={[s.dayRow, s.divider]}
          >
            <View style={[s.dayIcon, s.weatherIcon]}>
              <FarmIcon name="forecast" size={21} color={c.forest} />
            </View>
            <View style={s.copy}>
              <Text style={s.title}>Weather report</Text>
              <Text style={s.meta}>
                {weatherSample.conditions} · Sample for{" "}
                {weatherSample.location.split(",")[0]}
              </Text>
            </View>
            <Text style={s.weatherValue}>{weatherSample.temperature}°</Text>
            <FarmIcon name="chevron" size={17} color={c.forest} />
          </FarmPressable>
        </View>
      </FarmReveal>

      <HomeAlerts />
      <HomeQuickServices
        singleColumn={width < 335 || fontScale > 1.3}
        onShortcuts={() => setSheet("features")}
      />
      <HomeMarketOpportunities />
      <HomeFarmingAssistant />
      <HomeGuideCard onOpen={() => setSheet("guide")} />

      <DashboardModal
        title={sheetTitle ?? ""}
        visible={sheet !== null}
        onClose={closeSheet}
        compact={sheet === "farm-details"}
      >
        {sheet === "farm-details" && (
          <FarmDetailsContent onOpenFarm={() => navigate(farmRoute)} />
        )}
        {sheet === "tasks" && (
          <>
            {nextTask ? (
              <>
                <Text style={s.sheetCopy}>
                  Mark this task when you’ve finished it.
                </Text>
                <TaskList taskId={nextTask.id} />
                <FarmButton
                  title="View activity details"
                  onPress={() =>
                    navigate({
                      pathname: farmActivityDetailsRoute,
                      params: { id: nextTask.id },
                    })
                  }
                />
              </>
            ) : (
              <Text style={s.sheetCopy}>No pending tasks today.</Text>
            )}
            <FarmButton
              title="Open activity calendar"
              onPress={() => navigate(farmActivitiesRoute)}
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
              onPress={() => navigate("/(tabs)/services")}
            />
          </>
        )}
        {sheet === "guide" && (
          <HomeGuidePanel
            guide={guide}
            onSelect={setGuide}
            onNavigate={navigate}
          />
        )}
        {detail && (
          <>
            <Text style={s.sheetCopy}>{detail.message}</Text>
            <FarmButton
              title={detail.action}
              onPress={() => navigate(detail.href)}
            />
          </>
        )}
      </DashboardModal>
    </DashboardPage>
  );
}

const s = StyleSheet.create({
  section: { gap: 8 },
  dayBoard: {
    backgroundColor: c.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.line,
    paddingHorizontal: 11,
  },
  dayRow: {
    minHeight: 63,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dayIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.sage,
  },
  weatherIcon: { backgroundColor: c.peach },
  weatherValue: { color: c.forest, fontSize: 21, fontWeight: "700" },
  copy: { flex: 1, gap: 2 },
  title: { color: c.ink, fontSize: 15, fontWeight: "700" },
  meta: { color: c.muted, fontSize: 13, lineHeight: 18 },
  divider: { borderTopWidth: 1, borderColor: c.line },
  sheetCopy: { color: c.ink, fontSize: 15, lineHeight: 22 },
});
