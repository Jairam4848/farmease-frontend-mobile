import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Platform, Text, View } from "react-native";

import {
  FarmButton,
  SectionHeading,
  dashboardStyles as ui,
} from "@/features/dashboard/components/DashboardUI";
import {
  WorkspaceAction,
  workspaceStyles,
} from "@/features/dashboard/components/FarmWorkspaceUI";
import { serviceRoute } from "@/features/dashboard/home-content";
import { farmColors as c } from "@/features/dashboard/theme";

import {
  diseaseAlert,
  wildlifeIncident,
  wildlifeIncidentRoute,
} from "../alert-content";
import { sendSampleWildlifeNotification } from "../wildlife-notifications";
import { HomeDestination } from "../components/HomeDestination";

export function CropProtectionScreen() {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");

  async function simulate() {
    if (busy) return;
    setBusy(true);
    setFeedback("");
    try {
      const result = await sendSampleWildlifeNotification();
      if (result === "web")
        router.navigate(wildlifeIncidentRoute(wildlifeIncident.id));
      else
        setFeedback(
          result === "sent"
            ? "Sample notification sent. Tap it to open this incident."
            : "Notifications are off. You can still open the sample incident here.",
        );
    } catch {
      setFeedback(
        "Could not send the sample notification. You can still open the incident here.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <HomeDestination>
      <SectionHeading title="Wildlife alerts" />
      <View style={workspaceStyles.list}>
        <WorkspaceAction
          icon="shield"
          title={wildlifeIncident.title}
          detail="Sample incident · After dark"
          tone={c.peach}
          onPress={() =>
            router.navigate(wildlifeIncidentRoute(wildlifeIncident.id))
          }
        />
      </View>
      <Text style={ui.body}>
        {Platform.OS === "web"
          ? "Preview the incident that a sample night-time notification would open."
          : "Try the alert with a sample night-time detection. The demo uses a local device notification."}
      </Text>
      <FarmButton
        title={
          Platform.OS === "web"
            ? "Preview notification link"
            : busy
              ? "Sending sample…"
              : "Simulate wildlife detection"
        }
        onPress={simulate}
      />
      {feedback ? (
        <Text accessibilityLiveRegion="polite" style={ui.body}>
          {feedback}
        </Text>
      ) : null}
    </HomeDestination>
  );
}

export function CropHealthScreen() {
  return (
    <HomeDestination>
      <SectionHeading title="Disease alerts" />
      <View style={workspaceStyles.list}>
        <WorkspaceAction
          icon="leaf"
          title={diseaseAlert.title}
          detail="Sample scouting report"
          tone={c.sage}
          onPress={() =>
            router.navigate({
              pathname: "/(home)/crop-health/[id]",
              params: { id: diseaseAlert.id },
            })
          }
        />
      </View>
    </HomeDestination>
  );
}

export function WildlifeIncidentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <AlertDetails
      alert={id === wildlifeIncident.id ? wildlifeIncident : undefined}
      followUp="Keep clear of wildlife. Review your field camera or check the boundary in daylight from a safe place."
      action="Open crop protection"
      onBack={() => router.dismissTo("/(home)/crop-protection")}
    />
  );
}

export function DiseaseAlertScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <AlertDetails
      alert={id === diseaseAlert.id ? diseaseAlert : undefined}
      followUp="Record the affected rows and take clear leaf photos for a local crop adviser before deciding how to treat the field."
      action="Open crop health"
      onBack={() => router.dismissTo("/(home)/crop-health")}
      onExpert={() => router.navigate(serviceRoute("Expert support"))}
    />
  );
}

function AlertDetails({
  alert,
  followUp,
  action,
  onBack,
  onExpert,
}: {
  alert?: typeof wildlifeIncident | typeof diseaseAlert;
  followUp: string;
  action: string;
  onBack: () => void;
  onExpert?: () => void;
}) {
  return (
    <HomeDestination>
      <SectionHeading title={alert?.title ?? "Alert unavailable"} />
      {alert && (
        <View style={ui.card}>
          <Text style={ui.title}>{alert.crop} · Sample alert</Text>
          <Text style={ui.body}>{alert.observation}</Text>
          <Text style={ui.body}>{alert.detail}</Text>
          <Text style={ui.title}>What to do next</Text>
          <Text style={ui.body}>{followUp}</Text>
        </View>
      )}
      {alert && onExpert && (
        <FarmButton title="Ask an expert" onPress={onExpert} />
      )}
      <FarmButton title={action} light onPress={onBack} />
    </HomeDestination>
  );
}
