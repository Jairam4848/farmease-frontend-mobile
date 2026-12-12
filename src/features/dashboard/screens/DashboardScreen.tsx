import { router, type Href } from "expo-router";
import { useState } from "react";
import { Text, useWindowDimensions, View } from "react-native";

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
import { FarmToolbar, WorkspaceAction } from "../components/FarmWorkspaceUI";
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

const pageSpacing = { horizontalPadding: 14, topPadding: 7, sectionGap: 12 };

type Sheet = FeatureDetail | "features" | "guide" | "tasks" | "farm-details";

export function DashboardScreen() {
  const { account } = useOnboardingFlow();
  const { tasks } = useDemoFarm();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [guide, setGuide] = useState<FieldGuide | null>(null);
  const { width, fontScale } = useWindowDimensions();
  const stackedDay = width < 340 || fontScale > 1.3;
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
      <FarmToolbar title="FarmEase" pendingCount={pending.length} dense />
      <HomeFarmOverview
        parcels={account?.parcels ?? []}
        onDetails={() => setSheet("farm-details")}
      />
      <FarmReveal delay={45} animateLayout>
        <View className="mb-1 flex-row flex-wrap items-center justify-between gap-x-2">
          <Text
            accessibilityRole="header"
            className="min-w-[100px] flex-1 text-[16px] font-semibold leading-5 text-farm-ink"
          >
            Today’s activities
          </Text>
          <View className="flex-row flex-wrap items-center gap-x-2">
            <FarmPressable
              accessibilityRole="button"
              accessibilityLabel="Open activity calendar"
              onPress={() => router.navigate(farmActivitiesRoute)}
              className="min-h-[44px] min-w-[44px] items-center justify-center"
            >
              <Text className="text-[12px] font-semibold text-farm-forest">
                Calendar
              </Text>
            </FarmPressable>
            <FarmPressable
              accessibilityRole="button"
              onPress={() =>
                router.navigate({
                  pathname: farmActivitiesRoute,
                  params: { add: "1" },
                })
              }
              className="flex-row items-center justify-center gap-1 rounded-md bg-farm-lime px-3 py-2 active:opacity-75"
            >
              <FarmIcon name="plus" size={14} color={c.forest} />
              <Text className="shrink text-[12px] font-semibold text-farm-forest">
                Add activity
              </Text>
            </FarmPressable>
          </View>
        </View>
        <View className={stackedDay ? "gap-2" : "flex-row items-stretch gap-2"}>
          <FarmPressable
            accessibilityRole="button"
            accessibilityHint="Opens the next task and activity calendar"
            onPress={() => {
              if (nextTask) setSheet("tasks");
              else router.navigate(farmActivitiesRoute);
            }}
            className={`min-w-0 justify-between gap-2 rounded-[18px] rounded-tr-[8px] border border-[#DFDFCD] bg-[#FFFBF0] px-3 ${stackedDay ? "min-h-[78px] py-2" : "min-h-[107px] flex-1 py-2.5"}`}
          >
            <View className="flex-row items-center justify-between gap-2">
              <View className="h-[28px] w-[28px] items-center justify-center rounded-full bg-[#E7EFBF]">
                <FarmIcon
                  name={nextTask ? "clipboard" : "check"}
                  size={15}
                  color={c.forest}
                />
              </View>
              <FarmIcon name="forward" size={15} color={c.forest} />
            </View>
            <FarmReveal
              key={nextTask?.id ?? "complete"}
              className="min-w-0 gap-0.5"
            >
              <Text className="text-[14px] font-semibold leading-[18px] tracking-[-0.2px] text-[#1F3529]">
                {nextTask?.title ?? "No pending tasks today"}
              </Text>
              <Text className="text-[11px] leading-[15px] text-[#4E6356]">
                {nextTask
                  ? `${nextTask.crop} · ${nextTask.time}`
                  : "Open the calendar for upcoming work"}
              </Text>
            </FarmReveal>
          </FarmPressable>

          <FarmPressable
            accessibilityRole="button"
            onPress={() => router.navigate(weatherRoute)}
            className={`min-w-0 justify-between gap-0.5 rounded-[18px] rounded-bl-[8px] bg-[#DCEBEF] px-2.5 ${stackedDay ? "min-h-[78px] py-2" : "min-h-[107px] w-[38%] py-2.5"}`}
          >
            <Text className="text-[11px] font-semibold leading-[15px] text-[#254F5A]">
              Weather report
            </Text>
            <View className="flex-row flex-wrap items-center gap-x-1.5">
              <Text className="shrink text-[30px] leading-[33px] tracking-[-1.2px] tabular-nums text-[#173D47]">
                {weatherSample.temperature}°
              </Text>
              <FarmIcon name="forecast" size={20} color="#325F6B" />
            </View>
            <View>
              <Text className="text-[11px] font-semibold leading-[15px] text-[#214652]">
                {weatherSample.conditions}
              </Text>
              <Text className="text-[11px] leading-[15px] text-[#3B5962]">
                Sample · {weatherSample.location.split(",")[0]}
              </Text>
            </View>
          </FarmPressable>
        </View>
      </FarmReveal>

      <HomeQuickServices
        singleColumn={width < 320 || fontScale > 1.25}
        onShortcuts={() => setSheet("features")}
      />

      <HomeAlerts />
      <HomeMarketOpportunities />
      <View className="gap-2">
        <HomeFarmingAssistant />
        <HomeGuideCard onOpen={() => setSheet("guide")} />
      </View>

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
                <Text className="text-[14px] leading-5 text-farm-ink">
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
              <Text className="text-[14px] leading-5 text-farm-ink">
                No pending tasks today.
              </Text>
            )}
            <FarmButton
              title="Open activity calendar"
              onPress={() => navigate(farmActivitiesRoute)}
            />
          </>
        )}
        {sheet === "features" && (
          <>
            <View className="rounded-xl border border-farm-line bg-farm-surface px-3">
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
            <Text className="text-[14px] leading-5 text-farm-ink">
              {detail.message}
            </Text>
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
