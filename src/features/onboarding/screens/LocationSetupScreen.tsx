import { Image } from "expo-image";
import { Redirect, router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";

import {
  SetupAction,
  SetupError,
  SetupPage,
  setupClasses,
} from "../components/SetupUI";
import { useOnboardingFlow } from "../flow-context";

const photo = require("../../../../assets/images/farm/field-irrigation.jpg");

export default function LocationSetupScreen() {
  const { account, finishSetup, busy } = useOnboardingFlow();
  const [error, setError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<
    "device" | "manual" | null
  >(null);

  if (!account) return null;
  if (!account.personal) return <Redirect href="/(setup)/personal" />;
  if (!account.parcels.length) return <Redirect href="/(setup)/farms" />;

  const locations = [
    ...new Set(account.parcels.map((parcel) => parcel.location)),
  ];

  async function finish(useDevice: boolean) {
    if (busy || pendingAction) return;
    setPendingAction(useDevice ? "device" : "manual");
    setError(null);

    try {
      await finishSetup(useDevice);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : useDevice
            ? "Device location is unavailable. You can keep your manual locations."
            : "Could not finish setup. Try again.",
      );
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <SetupPage
      step={4}
      title="Farm location"
      description="Allow device location access or finish with the locations you entered for your parcels."
      onBack={() => router.dismissTo("/(setup)/farms")}
      busy={busy || pendingAction !== null}
    >
      <View className="flex-row items-center gap-2.5 rounded-[15px] rounded-bl-[5px] bg-[#DBEBE7] p-2.5">
        <View className="relative h-[66px] w-[64px] shrink-0 overflow-hidden rounded-[10px] bg-[#BDDBCE]">
          <Image
            source={photo}
            contentFit="cover"
            contentPosition="center"
            accessible={false}
            style={StyleSheet.absoluteFill}
          />
        </View>
        <View className="min-w-0 flex-1 gap-0.5">
          <Text className="text-[14px] font-semibold leading-[18px] text-[#214A42]">
            Device location is optional
          </Text>
          <Text className={setupClasses.small}>
            FarmEase asks for permission when you choose to use your location.
          </Text>
        </View>
      </View>

      <View className={setupClasses.surface}>
        <Text
          accessibilityRole="header"
          className="text-[14px] font-semibold leading-[18px] text-[#203B30]"
        >
          Your saved {locations.length === 1 ? "location" : "locations"}
        </Text>
        <View className="gap-1.5">
          {locations.map((location) => (
            <View
              key={location}
              className="flex-row items-center gap-2 rounded-lg bg-[#ECF0E2] px-2 py-1.5"
            >
              <FarmIcon name="pin" size={15} color="#315B47" />
              <Text className="min-w-0 flex-1 text-[13px] leading-[18px] text-[#203B30]">
                {location}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <SetupError message={error} />
      <View className={setupClasses.actions}>
        <SetupAction
          label={
            pendingAction === "device"
              ? "Checking location…"
              : "Allow location and finish"
          }
          icon="pin"
          disabled={busy || pendingAction !== null}
          onPress={() => finish(true)}
        />
        <SetupAction
          label={
            pendingAction === "manual"
              ? "Finishing setup…"
              : "Finish with saved locations"
          }
          secondary
          disabled={busy || pendingAction !== null}
          onPress={() => finish(false)}
        />
      </View>
    </SetupPage>
  );
}
