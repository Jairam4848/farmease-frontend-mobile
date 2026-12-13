import { router, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";

import { DashboardPage } from "@/features/dashboard/components/DashboardUI";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import { FarmToolbar } from "@/features/dashboard/components/FarmWorkspaceUI";
import { useDemoFarm } from "@/features/dashboard/demo-store";

import { BookingManagement } from "./BookingManagement";
import { LabourBooking } from "./LabourBooking";
import { ServiceCatalogue } from "./ServiceCatalogue";
import { useServiceBookings } from "./booking-store";

const headings = {
  labour: "Agricultural labour",
  tractor: "Tractor rental",
  machinery: "Machinery rental",
  "cold-storage": "Cold storage",
  transport: "Farm transport",
  inputs: "Seeds and fertilizers",
  warehouses: "Warehouses",
  bookings: "My bookings",
} as const;

const pageSpacing = { horizontalPadding: 13, topPadding: 8, sectionGap: 9 };

export function BookingScreen() {
  const { section, providerId, status, bookingId } = useLocalSearchParams<{
    section: string;
    providerId?: string;
    status?: string;
    bookingId?: string;
  }>();
  const { tasks } = useDemoFarm();
  const { ready, storageError } = useServiceBookings();
  const title = Object.hasOwn(headings, section)
    ? headings[section as keyof typeof headings]
    : undefined;

  function back() {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/services");
  }

  return (
    <DashboardPage compact animateEntrance={false} contentSpacing={pageSpacing}>
      <FarmToolbar
        title="FarmEase"
        pendingCount={tasks.filter(({ done }) => !done).length}
        dense
      />
      <View className="flex-row items-center gap-2 border-b border-[#D9E5E4] pb-1">
        <FarmPressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={back}
          className="h-[44px] w-[44px] shrink-0 items-center justify-center active:opacity-70"
        >
          <View className="h-[35px] w-[35px] rotate-180 items-center justify-center rounded-full bg-[#E3EDE9]">
            <FarmIcon name="forward" size={17} color="#254B4B" />
          </View>
        </FarmPressable>
        <Text
          accessibilityRole="header"
          className="min-w-0 flex-1 text-[20px] font-semibold leading-6 tracking-[-0.35px] text-[#193F39]"
        >
          {title ?? "Services"}
        </Text>
      </View>
      {!!storageError && (
        <Text
          accessibilityRole="alert"
          className="rounded-lg bg-farm-peach p-2 text-[13px] leading-[18px] text-[#793329]"
        >
          {storageError}
        </Text>
      )}
      {!title ? (
        <View className="gap-2 rounded-xl border border-farm-line bg-farm-surface p-3">
          <Text className="text-[13px] text-farm-ink">
            This service page is unavailable.
          </Text>
          <FarmPressable
            accessibilityRole="button"
            className="min-h-[44px] self-start justify-center rounded-lg bg-farm-sage px-3"
            onPress={() => router.replace("/(tabs)/services")}
          >
            <Text className="text-[13px] font-semibold text-farm-forest">
              Open Services
            </Text>
          </FarmPressable>
        </View>
      ) : !ready ? (
        !storageError && (
          <Text
            accessibilityLiveRegion="polite"
            className="text-[13px] text-farm-muted"
          >
            Loading booking records…
          </Text>
        )
      ) : section === "bookings" ? (
        <BookingManagement bookingId={bookingId} status={status} />
      ) : section === "labour" ? (
        <LabourBooking providerId={providerId} />
      ) : (
        <ServiceCatalogue section={section} providerId={providerId} />
      )}
    </DashboardPage>
  );
}
