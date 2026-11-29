import { router, type Href } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  DashboardModal,
  DashboardPage,
  dashboardPageMaxWidth,
} from "@/features/dashboard/components/DashboardUI";
import { FarmReveal } from "@/features/dashboard/components/FarmMotion";
import { useDemoFarm } from "@/features/dashboard/demo-store";
import { farmColors as c } from "@/features/dashboard/theme";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";

import {
  ProfileLogout,
  ProfileMenu,
  ProfileShortcuts,
} from "../components/ProfileActions";
import { ProfileHero } from "../components/ProfileHero";
import {
  ProfileMetrics,
  type ProfileMetric,
} from "../components/ProfileMetrics";
import { FarmActivity, ProfileTopBar } from "../components/ProfileOverview";
import { ProfilePanelContent } from "../components/ProfilePanels";
import {
  defaultProfile,
  panelTitles,
  type ProfileAction,
  type ProfileIdentity,
  type ProfilePanel,
} from "../profile-content";

const spacing = { horizontalPadding: 16, topPadding: 10, sectionGap: 13 };
const acresFormat = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

export function ProfileScreen() {
  const { account, updateProfile, signOut, busy } = useOnboardingFlow();
  const [panel, setPanel] = useState<ProfilePanel | null>(null);
  const [showSaved, setShowSaved] = useState(false);
  const [error, setError] = useState("");
  const parcels = account?.parcels ?? [];
  const profile = {
    name: account?.personal?.name ?? defaultProfile.name,
    location:
      account?.profileLocation ??
      parcels[0]?.location ??
      defaultProfile.location,
  };
  const totalAcres = parcels.reduce((total, parcel) => total + parcel.acres, 0);
  const cropCount = new Set(parcels.map((parcel) => parcel.crop.toLowerCase()))
    .size;
  const { enquiries, listings, savedListingIds, tasks } = useDemoFarm();
  const { left, right } = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const pageWidth = Math.min(width - left - right, dashboardPageMaxWidth);
  const contentWidth = pageWidth - spacing.horizontalPadding * 2;
  const largeText = fontScale > 1.25;
  const narrowShortcuts = contentWidth < 304 || largeText;
  const completed = tasks.filter((task) => task.done).length;
  const pending = tasks.length - completed;
  const completion = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;
  const metrics: ProfileMetric[] = [
    {
      label: "Acres",
      value: acresFormat.format(totalAcres),
      icon: "leaf",
      iconColor: "#3F713A",
    },
    {
      label: "Crops",
      value: String(cropCount),
      icon: "sprout",
      iconColor: "#A57021",
    },
    {
      label: "Total earnings",
      value: "—",
      icon: "coins",
      iconColor: "#AA4A2D",
      accessibilityLabel: "Total earnings unavailable in this demo",
    },
    {
      label: "Tasks done",
      value: `${completion}%`,
      icon: "trend",
      iconColor: "#37302A",
    },
  ];
  const report = [
    { label: "Tasks completed", value: `${completed} of ${tasks.length}` },
    { label: "Marketplace listings", value: String(listings.length) },
    { label: "Saved produce", value: String(savedListingIds.length) },
    { label: "Service enquiries", value: String(enquiries.length) },
  ];

  function openRoute(href: Href) {
    setPanel(null);
    router.navigate(href);
  }

  function handleAction(action: ProfileAction) {
    if ("panel" in action) setPanel(action.panel);
    else openRoute(action.href);
  }

  function editProfile() {
    setShowSaved(false);
    setError("");
    setPanel("settings");
  }

  function close() {
    setError("");
    setPanel(null);
  }

  async function saveProfile(nextProfile: ProfileIdentity) {
    if (busy) return;
    setError("");
    try {
      await updateProfile(nextProfile.name, nextProfile.location);
      close();
      setShowSaved(true);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not save your profile.",
      );
    }
  }

  async function logout() {
    if (busy) return;
    setError("");
    try {
      await signOut();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not sign out.");
    }
  }

  return (
    <DashboardPage compact contentSpacing={spacing} animateEntrance={false}>
      <ProfileTopBar
        pending={pending}
        onReminders={() => openRoute("/(tabs)/notifications")}
        onSettings={editProfile}
      />
      <FarmReveal animateLayout>
        <ProfileHero
          profile={profile}
          pageWidth={pageWidth}
          inset={spacing.horizontalPadding}
          largeText={largeText}
          onEdit={editProfile}
        />
        <ProfileMetrics
          metrics={metrics}
          twoColumns={contentWidth < 236 || largeText}
        />
      </FarmReveal>
      {showSaved && (
        <FarmReveal>
          <Text style={s.saved} accessibilityLiveRegion="polite">
            Profile updated on this device.
          </Text>
        </FarmReveal>
      )}
      <FarmActivity pending={pending} onDetails={() => setPanel("activity")} />
      <ProfileShortcuts twoColumns={narrowShortcuts} onSelect={handleAction} />
      <ProfileMenu onSelect={handleAction} />
      <ProfileLogout onPress={() => setPanel("logout")} />
      <DashboardModal
        title={panel ? panelTitles[panel] : ""}
        visible={panel !== null}
        onClose={close}
      >
        {error ? (
          <Text accessibilityRole="alert" style={s.error}>
            {error}
          </Text>
        ) : null}
        {panel && (
          <ProfilePanelContent
            panel={panel}
            profile={profile}
            report={report}
            openPanel={setPanel}
            openRoute={openRoute}
            saveProfile={saveProfile}
            close={close}
            logout={logout}
          />
        )}
      </DashboardModal>
    </DashboardPage>
  );
}

const s = StyleSheet.create({
  error: { color: c.error, fontSize: 14 },
  saved: {
    backgroundColor: c.sage,
    color: c.forest,
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
  },
});
