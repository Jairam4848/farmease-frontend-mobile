import * as Notifications from "expo-notifications";
import { router, useRootNavigationState, useSegments } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";

import { useOnboardingFlow } from "@/features/onboarding/flow-context";

import {
  getNotificationIncident,
  wildlifeIncident,
  wildlifeIncidentRoute,
} from "./alert-content";

const channelId = "crop-protection";

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    async handleNotification(notification) {
      const show = Boolean(
        getNotificationIncident(notification.request.content.data),
      );
      return {
        shouldShowBanner: show,
        shouldShowList: show,
        shouldPlaySound: show && Platform.OS === "android",
        shouldSetBadge: false,
      };
    },
  });
}

function canNotify(permission: Notifications.NotificationPermissionsStatus) {
  return (
    permission.granted ||
    permission.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

export async function sendSampleWildlifeNotification() {
  if (Platform.OS === "web") return "web";
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(channelId, {
      name: "Crop protection alerts",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const existing = await Notifications.getPermissionsAsync();
  const permission = canNotify(existing)
    ? existing
    : await Notifications.requestPermissionsAsync();
  if (!canNotify(permission)) return "denied";

  await Notifications.scheduleNotificationAsync({
    content: {
      title: `Sample alert · ${wildlifeIncident.title}`,
      body: "Night-time detection. Tap to open the crop protection incident.",
      data: {
        kind: "crop-protection-incident",
        incidentId: wildlifeIncident.id,
      },
    },
    trigger: Platform.OS === "android" ? { channelId } : null,
  });
  return "sent";
}

export function WildlifeNotificationBridge() {
  const { account, ready } = useOnboardingFlow();
  const navigation = useRootNavigationState();
  const segments = useSegments();
  const [pending, setPending] = useState<{
    incidentId: string;
    requestId: string;
  } | null>(null);
  const lastHandled = useRef<string | null>(null);

  useEffect(() => {
    if (Platform.OS === "web") return;
    function receive(response: Notifications.NotificationResponse) {
      const request = response.notification.request;
      const incidentId = getNotificationIncident(request.content.data);
      if (
        response.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER &&
        incidentId
      ) {
        setPending({ incidentId, requestId: request.identifier });
      }
    }
    const subscription =
      Notifications.addNotificationResponseReceivedListener(receive);
    const last = Notifications.getLastNotificationResponse();
    if (last) receive(last);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    // Wait for the startup redirect to settle on a protected screen.
    const group = segments[0];
    if (
      !pending ||
      !ready ||
      !account?.complete ||
      !navigation?.key ||
      (group !== "(tabs)" && group !== "(home)" && group !== "(farm)")
    )
      return;
    if (lastHandled.current !== pending.requestId) {
      lastHandled.current = pending.requestId;
      router.navigate(wildlifeIncidentRoute(pending.incidentId));
      const last = Notifications.getLastNotificationResponse();
      if (last?.notification.request.identifier === pending.requestId) {
        Notifications.clearLastNotificationResponse();
      }
    }
    setPending(null);
  }, [account?.complete, navigation?.key, pending, ready, segments]);

  return null;
}
