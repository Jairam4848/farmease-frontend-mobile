import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { farmSerif } from "@/features/dashboard/theme";
import {
  SetupAction,
  SetupError,
  SetupFrame,
} from "@/features/onboarding/components/SetupUI";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";

const heroPhoto = require("../../../../assets/images/farm-journal.jpg");
const benefits = [
  {
    icon: "leaf",
    label: "Fields",
    title: "Manage your fields",
    description: "Keep crops and land records in one place.",
    photo: require("../../../../assets/images/home/maize-field.jpg"),
  },
  {
    icon: "market",
    label: "Market",
    title: "Explore the market",
    description: "Browse produce and keep a shortlist.",
    photo: require("../../../../assets/images/market/produce-farmer.jpg"),
  },
  {
    icon: "tractor",
    label: "Services",
    title: "Find farm services",
    description: "Plan the equipment and help you need.",
    photo: require("../../../../assets/images/services/tractor.jpg"),
  },
] as const;

type Benefit = (typeof benefits)[number];

export function IntroScreen() {
  const { markIntroSeen, busy } = useOnboardingFlow();
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Benefit>(benefits[0]);

  async function start() {
    if (busy) return;
    setError(null);
    try {
      await markIntroSeen();
      router.replace("/(auth)/access");
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Try opening FarmEase again.",
      );
    }
  }

  return (
    <SetupFrame
      headerAction={
        <FarmPressable
          accessibilityRole="button"
          accessibilityState={{ disabled: busy }}
          disabled={busy}
          onPress={() => void start()}
          className="min-h-[44px] min-w-[44px] items-center justify-center px-2 active:opacity-70 disabled:opacity-50"
        >
          <Text className="text-[12px] font-semibold text-[#244637]">
            Skip intro
          </Text>
        </FarmPressable>
      }
    >
      <FarmReveal className="overflow-hidden rounded-[22px] rounded-tl-[8px] bg-[#193F32]">
        <View className="relative h-[126px] bg-[#D9E4AF]">
          <Image
            source={heroPhoto}
            contentFit="cover"
            contentPosition={{ left: "50%", top: "57%" }}
            accessible={false}
            style={StyleSheet.absoluteFill}
          />
        </View>
        <View className="gap-1 border-t-[3px] border-[#DDEAA9] px-3.5 pb-3 pt-2.5">
          <Text
            accessibilityRole="header"
            className="text-[27px] leading-[31px] tracking-[-0.5px] text-[#FFF8E9]"
            style={s.heroTitle}
          >
            A better day in the field.
          </Text>
          <Text className="text-[13px] leading-[18px] text-[#DCE9D7]">
            Plan your farm work and keep track of what grows.
          </Text>
        </View>
      </FarmReveal>

      <FarmReveal delay={65} className="gap-2">
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Explore FarmEase features"
          className="flex-row flex-wrap gap-1 rounded-[14px] bg-[#E8EEDC] p-1"
        >
          {benefits.map((benefit) => {
            const active = selected === benefit;
            return (
              <FarmPressable
                key={benefit.label}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                onPress={() => setSelected(benefit)}
                className={`min-h-[44px] min-w-[76px] flex-1 flex-row flex-wrap items-center justify-center gap-1 rounded-[10px] px-1 py-1 active:opacity-75 ${active ? "bg-[#193F32]" : ""}`}
              >
                <FarmIcon
                  name={benefit.icon}
                  size={14}
                  color={active ? "#DDEAA9" : "#315B47"}
                />
                <Text
                  className={`shrink text-[12px] font-semibold leading-[16px] ${active ? "text-[#FFF8E9]" : "text-[#244637]"}`}
                >
                  {benefit.label}
                </Text>
              </FarmPressable>
            );
          })}
        </View>
        <View className="min-h-[78px] rounded-[14px] rounded-br-[5px] border border-[#E4D8C7] bg-[#F5E7D7]">
          <FarmReveal
            key={selected.label}
            className="flex-row items-center gap-2.5 p-2.5"
          >
            <View className="relative h-[56px] w-[65px] shrink-0 overflow-hidden rounded-[9px] bg-[#E6E7D0]">
              <Image
                source={selected.photo}
                contentFit="cover"
                contentPosition="right"
                accessible={false}
                style={StyleSheet.absoluteFill}
              />
            </View>
            <View
              className="min-w-0 flex-1 gap-0.5"
              accessibilityLiveRegion="polite"
            >
              <Text className="text-[14px] font-semibold leading-[18px] text-[#203B30]">
                {selected.title}
              </Text>
              <Text className="text-[12px] leading-[17px] text-[#475C51]">
                {selected.description}
              </Text>
            </View>
          </FarmReveal>
        </View>
      </FarmReveal>

      <SetupError message={error} />
      <SetupAction
        label={busy ? "Getting started…" : "Get started"}
        disabled={busy}
        onPress={() => void start()}
      />
    </SetupFrame>
  );
}

const s = StyleSheet.create({ heroTitle: { fontFamily: farmSerif } });
