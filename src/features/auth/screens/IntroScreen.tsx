import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmReveal } from "@/features/dashboard/components/FarmMotion";
import { farmColors as c, farmSerif } from "@/features/dashboard/theme";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";

import {
  PhoneAuthAction,
  PhoneAuthError,
  PhoneAuthFrame,
  PhoneAuthLink,
} from "../components/PhoneAuthUI";

const heroPhoto = require("../../../../assets/images/farm-journal.jpg");
const benefits = [
  {
    icon: "leaf",
    title: "Manage your fields",
    description: "Keep crops and land records in one place.",
  },
  {
    icon: "market",
    title: "Explore the market",
    description: "Browse produce and keep a shortlist.",
  },
  {
    icon: "tractor",
    title: "Find farm services",
    description: "Plan the equipment and help you need.",
  },
] as const;

export function IntroScreen() {
  const { markIntroSeen, busy } = useOnboardingFlow();
  const [error, setError] = useState<string>();

  async function start() {
    if (busy) return;
    setError(undefined);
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
    <PhoneAuthFrame
      headerAction={
        <PhoneAuthLink
          label="Skip intro"
          disabled={busy}
          onPress={() => void start()}
        />
      }
    >
      <FarmReveal style={s.hero}>
        <Image
          source={heroPhoto}
          contentFit="cover"
          contentPosition="top right"
          accessible={false}
          style={s.photo}
        />
        <View style={s.heroCopy}>
          <Text accessibilityRole="header" style={s.title}>
            A better day in the field.
          </Text>
          <Text style={s.detail}>
            Plan your farm work and keep track of what grows.
          </Text>
        </View>
      </FarmReveal>
      <FarmReveal style={s.benefits} delay={65}>
        {benefits.map((benefit) => (
          <View key={benefit.title} style={s.benefit}>
            <View style={s.benefitIcon}>
              <FarmIcon name={benefit.icon} size={20} color={c.forest} />
            </View>
            <View style={s.benefitCopy}>
              <Text style={s.benefitTitle}>{benefit.title}</Text>
              <Text style={s.benefitDescription}>{benefit.description}</Text>
            </View>
          </View>
        ))}
      </FarmReveal>
      <PhoneAuthError message={error} />
      <PhoneAuthAction
        label={busy ? "Getting started…" : "Get started"}
        disabled={busy}
        onPress={() => void start()}
      />
    </PhoneAuthFrame>
  );
}

const s = StyleSheet.create({
  hero: { overflow: "hidden", borderRadius: 21, backgroundColor: c.forest },
  photo: { width: "100%", height: 174, backgroundColor: c.sage },
  heroCopy: { padding: 17, gap: 6 },
  title: {
    color: c.white,
    fontFamily: farmSerif,
    fontSize: 33,
    letterSpacing: -0.8,
  },
  detail: { color: "#E3EED7", fontSize: 15, lineHeight: 22 },
  benefits: { gap: 10 },
  benefit: { flexDirection: "row", alignItems: "center", gap: 10 },
  benefitIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: c.sage,
    alignItems: "center",
    justifyContent: "center",
  },
  benefitCopy: { flex: 1, gap: 2 },
  benefitTitle: { color: c.ink, fontSize: 15, fontWeight: "700" },
  benefitDescription: { color: c.muted, fontSize: 13, lineHeight: 19 },
});
