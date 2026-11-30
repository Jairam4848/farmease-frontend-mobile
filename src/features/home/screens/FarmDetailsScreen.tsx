import { router } from "expo-router";
import { Text, View } from "react-native";

import { DashboardPage } from "@/features/dashboard/components/DashboardUI";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import { FarmBrandHeader } from "@/features/dashboard/components/FarmWorkspaceUI";
import { farmColors } from "@/features/dashboard/theme";

import { FarmDetailsContent } from "../components/FarmDetailsContent";

export function FarmDetailsScreen() {
  return (
    <DashboardPage compact toolbar={<FarmBrandHeader />}>
      <View className="flex-row items-center gap-2">
        <FarmPressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={() =>
            router.canGoBack() ? router.back() : router.replace("/(tabs)")
          }
          style={{
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: farmColors.white,
            borderColor: farmColors.line,
            borderWidth: 1,
            borderRadius: 12,
          }}
        >
          <FarmIcon name="back" size={19} color={farmColors.forest} />
        </FarmPressable>
        <Text
          accessibilityRole="header"
          className="min-w-0 flex-1 text-[19px] font-semibold text-farm-forest"
        >
          Farm details
        </Text>
      </View>
      <FarmDetailsContent
        onOpenFarm={() => router.navigate("/(tabs)/farm")}
      />
    </DashboardPage>
  );
}
