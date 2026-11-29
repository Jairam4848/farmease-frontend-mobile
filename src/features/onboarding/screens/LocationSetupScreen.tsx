import { Image } from "expo-image";
import { Redirect, router } from "expo-router";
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
      <View style={s.locationPanel}>
        <Image
          source={photo}
          contentFit="cover"
          contentPosition="center"
          accessible={false}
          style={s.photo}
        />
        <View style={s.panelCopy}>
          <View style={s.icon}>
            <FarmIcon name="pin" size={22} color={c.forest} />
          </View>
          <Text style={s.panelTitle}>Device location is optional</Text>
          <Text style={setupStyles.small}>
            FarmEase asks for permission when you choose to use your location.
          </Text>
        </View>
      </View>

      <View style={setupStyles.surface}>
        <Text accessibilityRole="header" style={s.savedTitle}>
          Your saved {locations.length === 1 ? "location" : "locations"}
        </Text>
        {locations.map((location) => (
          <View key={location} style={s.savedRow}>
            <FarmIcon name="pin" size={16} color={c.clay} />
            <Text style={[setupStyles.body, s.savedLocation]}>{location}</Text>
          </View>
        ))}
      </View>

      <SetupError message={error} />
      <View style={setupStyles.actions}>
        <SetupAction
          label={
            pendingAction === "device"
              ? "Checking location…"
              : "Allow location access"
          }
          icon="pin"
          disabled={busy || pendingAction !== null}
          onPress={() => finish(true)}
        />
        <SetupAction
          label={
            pendingAction === "manual"
              ? "Finishing setup…"
              : `Keep manual ${locations.length === 1 ? "location" : "locations"}`
          }
          secondary
          disabled={busy || pendingAction !== null}
          onPress={() => finish(false)}
        />
      </View>
    </SetupPage>
  );
}

const s = StyleSheet.create({
  locationPanel: {
    overflow: "hidden",
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.sage,
    borderRadius: 17,
    borderTopRightRadius: 39,
  },
  photo: { height: 124, width: "100%", backgroundColor: c.sage },
  panelCopy: { padding: 14, gap: 5 },
  icon: {
    marginTop: -34,
    marginBottom: 5,
    height: 43,
    width: 43,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: c.sage,
    backgroundColor: c.lime,
    justifyContent: "center",
    alignItems: "center",
  },
  panelTitle: { color: c.forest, fontSize: 16, fontWeight: "700" },
  savedTitle: { color: c.ink, fontSize: 16, fontWeight: "700" },
  savedRow: { flexDirection: "row", gap: 7, alignItems: "center" },
  savedLocation: { flex: 1, color: c.ink },
});
