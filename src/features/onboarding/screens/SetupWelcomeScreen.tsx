import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { farmColors as c } from "@/features/dashboard/theme";

import {
  SetupAction,
  SetupError,
  SetupPage,
  setupStyles,
} from "../components/SetupUI";
import { useOnboardingFlow } from "../flow-context";

const photo = require("../../../../assets/images/farm-journal.jpg");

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
        <Image
          source={photo}
          style={s.photo}
          contentFit="cover"
          contentPosition="center"
          accessible={false}
        />
      }
    >
      <View style={setupStyles.surface}>
        <View style={s.preview}>
          <View style={s.icon}>
            <FarmIcon name="leaf" size={21} color={c.forest} />
          </View>
          <View style={s.copy}>
            <Text style={s.previewTitle}>Register each field separately</Text>
            <Text style={setupStyles.small}>
              Record its crop, area and how you manage the land.
            </Text>
          </View>
        </View>
        <View style={s.preview}>
          <View style={s.icon}>
            <FarmIcon name="pin" size={21} color={c.forest} />
          </View>
          <View style={s.copy}>
            <Text style={s.previewTitle}>Set your location</Text>
            <Text style={setupStyles.small}>
              Enter a village or district for each parcel. Device location is
              optional.
            </Text>
          </View>
        </View>
      </View>
      <SetupError message={error} />
      <View style={setupStyles.actions}>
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

const s = StyleSheet.create({
  photo: {
    height: 168,
    width: "100%",
    borderRadius: 16,
    borderTopRightRadius: 44,
    backgroundColor: c.sage,
    marginBottom: 5,
  },
  preview: { flexDirection: "row", alignItems: "center", gap: 10 },
  icon: {
    height: 41,
    width: 41,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.sage,
  },
  copy: { flex: 1, gap: 2 },
  previewTitle: { color: c.ink, fontSize: 15, fontWeight: "700" },
});
