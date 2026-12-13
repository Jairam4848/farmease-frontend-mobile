import { Image } from "expo-image";
import { router } from "expo-router";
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

const photo = require("../../../../assets/images/farm/tractor-field.jpg");
const checklist = [
  {
    icon: "user",
    title: "Review your profile",
    detail: "Check your name, email and preferred language.",
  },
  {
    icon: "leaf",
    title: "Register each field separately",
    detail: "Record its crop, area and how you manage the land.",
  },
  {
    icon: "pin",
    title: "Set your location",
    detail: "Use saved parcel locations or allow device location.",
  },
] as const;

export default function SetupWelcomeScreen() {
  const { signOut, busy } = useOnboardingFlow();
  const [error, setError] = useState<string | null>(null);

  async function switchNumber() {
    if (busy) return;
    setError(null);
    try {
      await signOut();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not sign out. Try again.",
      );
    }
  }

  return (
    <SetupPage
      step={1}
      title="Set up your farm"
      description="Add your profile and the land you manage so you can see your own parcels in My Farm."
      beforeTitle={
        <View className="relative mb-1 h-[88px] overflow-hidden rounded-[15px] rounded-tr-[5px] border-b-[3px] border-[#ADC477] bg-[#DBE8BF]">
          <Image
            source={photo}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            contentPosition="right"
            accessible={false}
          />
        </View>
      }
    >
      <View className="overflow-hidden rounded-[15px] rounded-tl-[5px] border border-[#DDE2D3] bg-[#FFFCF2]">
        {checklist.map(({ icon, title, detail }, index) => (
          <View
            key={title}
            className={`min-h-[52px] flex-row items-center gap-2.5 px-2.5 py-2 ${index ? "border-t border-[#E4E6D7]" : ""}`}
          >
            <View
              className={`h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[9px] ${index === 2 ? "bg-[#F2E1CF]" : "bg-[#E5EDD4]"}`}
            >
              <FarmIcon name={icon} size={16} color="#315B47" />
            </View>
            <View className="min-w-0 flex-1 gap-0.5">
              <Text className="text-[13px] font-semibold leading-[17px] text-[#203B30]">
                {title}
              </Text>
              <Text className={setupClasses.small}>{detail}</Text>
            </View>
          </View>
        ))}
      </View>
      <SetupError message={error} />
      <View className={setupClasses.actions}>
        <SetupAction
          label="Start farm setup"
          disabled={busy}
          onPress={() => router.navigate("/(setup)/personal")}
        />
        <SetupAction
          label={busy ? "Signing out…" : "Use another number"}
          icon="logout"
          secondary
          disabled={busy}
          onPress={switchNumber}
        />
      </View>
    </SetupPage>
  );
}
