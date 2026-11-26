import { router } from "expo-router";
import { type ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

import { DashboardPage } from "../components/DashboardUI";
import { FarmIcon, type FarmIconName } from "../components/FarmIcon";
import { TaskList } from "../components/TaskList";
import { crops, useDemoFarm } from "../demo-store";
import { formatRupees } from "../theme";

const services: {
  label: string;
  purpose: string;
  service: string;
  icon: FarmIconName;
}[] = [
  {
    label: "Book labour",
    purpose: "Plan your farm workforce",
    service: "Labour",
    icon: "user",
  },
  {
    label: "Find a tractor",
    purpose: "Prepare for field work",
    service: "Tractor",
    icon: "tractor",
  },
  {
    label: "Arrange transport",
    purpose: "Move your produce",
    service: "Transport",
    icon: "truck",
  },
  {
    label: "Find storage",
    purpose: "Plan space for your harvest",
    service: "Storage",
    icon: "storage",
  },
];

function DashboardSection({
  number,
  title,
  description,
  action,
  onPress,
  children,
}: {
  number: string;
  title: string;
  description: string;
  action?: string;
  onPress?: () => void;
  children: ReactNode;
}) {
  return (
    <View className="gap-[12px]">
      <View className="flex-row items-start justify-between gap-[12px]">
        <View className="flex-1 gap-1">
          <Text className="text-[10px] font-semibold tracking-[1px] text-farm-clay">
            {number}
          </Text>
          <Text
            accessibilityRole="header"
            className="text-[20px] font-semibold tracking-[-0.5px] text-farm-ink"
          >
            {title}
          </Text>
          <Text className="text-[12px] leading-[18px] text-farm-muted">
            {description}
          </Text>
        </View>
        {action && (
          <Pressable
            accessibilityRole="button"
            onPress={onPress}
            className="min-h-[44px] justify-center active:opacity-60"
          >
            <Text className="text-[11px] font-semibold text-farm-forest">
              {action} ↗
            </Text>
          </Pressable>
        )}
      </View>
      {children}
    </View>
  );
}

export function DashboardScreen() {
  const { tasks, listings, enquiries } = useDemoFarm();
  const pending = tasks.filter((task) => !task.done);
  const completed = tasks.length - pending.length;
  const totalAcres = crops.reduce((total, crop) => total + crop.acres, 0);
  const listedTonnes = listings.reduce(
    (total, listing) => total + listing.quantity,
    0,
  );
  const quantityLabel = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(listedTonnes);

  return (
    <DashboardPage compact>
      <View className="flex-row items-center justify-between gap-[12px]">
        <View className="flex-1 gap-1">
          <Text className="text-[26px] font-bold tracking-[-1px] text-farm-forest">
            farm<Text className="font-normal">ease</Text>.
          </Text>
          <Text className="text-[10px] text-farm-muted">
            Warangal, Telangana · Demo farm
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open farm reminders"
          onPress={() => router.navigate("/(tabs)/notifications")}
          className="h-[46px] w-[46px] items-center justify-center rounded-[14px] border border-farm-line bg-farm-surface active:opacity-60"
        >
          <FarmIcon name="bell" size={21} />
        </Pressable>
      </View>

      <View className="gap-[12px]">
        <View className="gap-1">
          <Text
            accessibilityRole="header"
            className="text-[29px] font-semibold leading-[35px] tracking-[-1px] text-farm-ink"
          >
            Your farm. Your next steps.
          </Text>
          <Text className="text-[13px] leading-5 text-farm-muted">
            Know what needs care, what is growing, and what comes next.
          </Text>
        </View>
        <View className="flex-row gap-[12px]">
          {[
            { value: String(totalAcres), label: "Acres managed" },
            { value: String(crops.length), label: "Active crops" },
            { value: String(pending.length), label: "Open tasks" },
          ].map((metric) => (
            <View
              key={metric.label}
              className="flex-1 gap-1 rounded-[16px] border border-farm-line bg-farm-surface p-[12px]"
            >
              <Text className="text-[25px] font-semibold tracking-[-1px] text-farm-forest">
                {metric.value}
              </Text>
              <Text className="text-[10px] leading-4 text-farm-muted">
                {metric.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <DashboardSection
        number="01 / DO FIRST"
        title="Needs attention"
        description={
          pending.length
            ? `${pending.length} planned activities remain. Tap a checkbox when finished.`
            : "Your planned activities are complete. Review them in My Farm."
        }
        action="All tasks"
        onPress={() => router.navigate("/(tabs)/farm")}
      >
        <View className="gap-[12px] rounded-[16px] bg-farm-forest p-[16px]">
          <View className="flex-row items-center justify-between gap-[12px]">
            <Text className="flex-1 text-[13px] font-medium text-farm-surface">
              Farm activity progress
            </Text>
            <Text className="text-[12px] font-semibold text-farm-lime">
              {completed}/{tasks.length} done
            </Text>
          </View>
          <View className="h-[6px] overflow-hidden rounded-[12px] bg-[#355744]">
            <View
              className="h-full rounded-[12px] bg-farm-lime"
              style={{
                width: `${tasks.length ? (completed / tasks.length) * 100 : 0}%`,
              }}
            />
          </View>
        </View>
        {pending.length ? (
          <TaskList pendingOnly />
        ) : (
          <View className="flex-row items-center gap-[12px] rounded-[16px] bg-farm-sage p-[16px]">
            <FarmIcon name="check" size={24} />
            <Text className="flex-1 text-[13px] leading-5 text-farm-forest">
              All caught up. You can reopen a completed task from My Farm.
            </Text>
          </View>
        )}
      </DashboardSection>

      <DashboardSection
        number="02 / KEEP TRACK"
        title="Crop progress"
        description="Follow each field’s recorded stage before planning the next activity."
        action="My Farm"
        onPress={() => router.navigate("/(tabs)/farm")}
      >
        {crops.map((crop) => (
          <Pressable
            key={crop.id}
            accessibilityRole="button"
            accessibilityLabel={`View ${crop.name}: ${crop.stage}, ${crop.acres} acres`}
            onPress={() => router.navigate("/(tabs)/farm")}
            className="gap-[12px] rounded-[16px] border border-farm-line bg-farm-surface p-[16px] active:opacity-70"
          >
            <View className="flex-row items-center gap-[12px]">
              <View
                className="h-[44px] w-[44px] items-center justify-center rounded-[12px]"
                style={{ backgroundColor: crop.tone }}
              >
                <FarmIcon name="leaf" size={23} />
              </View>
              <View className="flex-1 gap-1">
                <Text className="text-[16px] font-semibold text-farm-ink">
                  {crop.name}
                </Text>
                <Text className="text-[11px] text-farm-muted">
                  {crop.field} · {crop.acres} acres
                </Text>
              </View>
              <FarmIcon name="arrow" size={17} />
            </View>
            <View className="flex-row items-center justify-between gap-[12px]">
              <Text className="flex-1 text-[12px] font-medium text-farm-forest">
                {crop.stage}
              </Text>
              <Text className="text-[10px] text-farm-muted">
                {crop.progress}% of demo cycle
              </Text>
            </View>
            <View className="h-[5px] overflow-hidden rounded-[12px] bg-farm-sage">
              <View
                className="h-full rounded-[12px] bg-[#7E9D4C]"
                style={{ width: `${crop.progress}%` }}
              />
            </View>
            <Text className="text-[11px] leading-[18px] text-farm-muted">
              Sample harvest estimate: {crop.estimate}. This is not a
              crop-health assessment.
            </Text>
          </Pressable>
        ))}
      </DashboardSection>

      <DashboardSection
        number="03 / PREPARE TO SELL"
        title="Harvest & sales"
        description="Know what you have listed, then plan buyers, transport, and storage."
        action="Market"
        onPress={() => router.navigate("/(tabs)/market")}
      >
        <View className="gap-[16px] rounded-[16px] border border-farm-line bg-farm-surface p-[16px]">
          <View className="flex-row gap-[16px]">
            <View className="flex-1 gap-1">
              <Text className="text-[25px] font-semibold text-farm-forest">
                {quantityLabel}
                <Text className="text-[12px] font-normal"> tonnes</Text>
              </Text>
              <Text className="text-[11px] text-farm-muted">
                Listed quantity · demo
              </Text>
            </View>
            <View className="flex-1 gap-1 border-l border-farm-line pl-[16px]">
              <Text className="text-[25px] font-semibold text-farm-forest">
                {listings.length}
              </Text>
              <Text className="text-[11px] text-farm-muted">
                Your produce listings
              </Text>
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.navigate({
                pathname: "/(tabs)/market",
                params: { create: "1" },
              })
            }
            className="min-h-[48px] flex-row items-center justify-between gap-[12px] rounded-[14px] bg-farm-forest px-[16px] py-[12px] active:opacity-70"
          >
            <Text className="flex-1 text-[14px] font-semibold text-farm-surface">
              List your harvest
            </Text>
            <FarmIcon name="arrow" color="#FFFFFF" size={18} />
          </Pressable>
          {listings.slice(0, 2).map((listing) => (
            <View
              key={listing.id}
              className="flex-row items-center justify-between gap-[12px]"
            >
              <Text className="flex-1 text-[12px] text-farm-ink">
                {listing.name} · {listing.quantity} t
              </Text>
              <Text className="text-[12px] font-semibold text-farm-forest">
                {formatRupees(listing.price)} / quintal
              </Text>
            </View>
          ))}
          <Text className="text-[10px] leading-4 text-farm-muted">
            Sample asking prices, not live market rates. Listing a crop does not
            mean it has been sold.
          </Text>
        </View>
      </DashboardSection>

      <DashboardSection
        number="04 / PLAN AHEAD"
        title="Prepare your next farm activity"
        description={`${enquiries.length} demo service enquiries saved. Arrange support before you need it.`}
      >
        <View className="flex-row flex-wrap gap-[12px]">
          {services.map((item) => (
            <Pressable
              key={item.service}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              onPress={() =>
                router.navigate({
                  pathname: "/(tabs)/services",
                  params: { service: item.service },
                })
              }
              className="min-w-[130px] flex-1 basis-[45%] gap-[12px] rounded-[16px] border border-farm-line bg-farm-surface p-[14px] active:opacity-70"
            >
              <FarmIcon name={item.icon} size={23} />
              <View className="gap-1">
                <Text className="text-[13px] font-semibold text-farm-ink">
                  {item.label}
                </Text>
                <Text className="text-[11px] leading-[17px] text-farm-muted">
                  {item.purpose}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
        <View className="gap-[12px] rounded-[16px] bg-farm-sage p-[16px]">
          <Text className="text-[15px] font-semibold text-farm-forest">
            Build a smarter farm, step by step.
          </Text>
          <View className="flex-row items-center gap-[12px]">
            <FarmIcon name="sun" size={20} />
            <View className="flex-1">
              <Text className="text-[12px] font-medium text-farm-ink">
                Local weather & alerts
              </Text>
              <Text className="text-[11px] leading-[18px] text-farm-muted">
                Not connected · no live forecast available
              </Text>
            </View>
          </View>
          <View className="flex-row items-center gap-[12px]">
            <FarmIcon name="drop" size={20} />
            <View className="flex-1">
              <Text className="text-[12px] font-medium text-farm-ink">
                Soil & irrigation monitoring
              </Text>
              <Text className="text-[11px] leading-[18px] text-farm-muted">
                No sensors linked · readings unavailable
              </Text>
            </View>
          </View>
          <Text className="text-[11px] leading-[18px] text-farm-muted">
            Keep field records now. Weather and device integrations can build on
            them when connected.
          </Text>
        </View>
      </DashboardSection>

      <Text className="text-[10px] leading-4 text-farm-muted">
        Demo farm: crops, quantities, prices, and activity plans are examples.
        Changes remain local and reset when you leave the demo or restart the
        app.
      </Text>
    </DashboardPage>
  );
}
