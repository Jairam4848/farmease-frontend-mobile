import { Redirect } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { FarmButton } from "@/features/dashboard/components/DashboardUI";
import { farmColors } from "@/features/dashboard/theme";
import { SplashScreen } from "@/features/launch/SplashScreen";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";

export default function StartupRoute() {
  const {
    ready,
    loadError,
    retryLoad,
    splashComplete,
    finishSplash,
    introSeen,
    account,
  } = useOnboardingFlow();

  if (!splashComplete) return <SplashScreen onContinue={finishSplash} />;
  if (!ready) {
    return (
      <View style={styles.loading}>
        {loadError ? (
          <>
            <Text style={styles.message}>
              Your setup couldn’t be loaded from this device.
            </Text>
            <FarmButton title="Try again" onPress={retryLoad} />
          </>
        ) : (
          <ActivityIndicator
            accessibilityLabel="Loading FarmEase"
            color={farmColors.forest}
          />
        )}
      </View>
    );
  }
  if (!account)
    return <Redirect href={introSeen ? "/(auth)/access" : "/(auth)/intro"} />;
  if (account.complete) return <Redirect href="/(tabs)" />;
  if (!account.personal) return <Redirect href="/(setup)/welcome" />;
  return (
    <Redirect
      href={account.parcels.length ? "/(setup)/location" : "/(setup)/farms"}
    />
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 16,
    backgroundColor: farmColors.paper,
  },
  message: { color: farmColors.ink, fontSize: 16, textAlign: "center" },
});
