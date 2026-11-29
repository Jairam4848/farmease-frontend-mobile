import { Link, type Href } from "expo-router";
import { useState } from "react";
import { Platform, Share, StyleSheet, Text, View } from "react-native";

import {
  FarmButton,
  FarmInput,
} from "@/features/dashboard/components/DashboardUI";
import { serviceRoute } from "@/features/dashboard/home-content";
import { farmColors as c } from "@/features/dashboard/theme";

import { type ProfileIdentity, type ProfilePanel } from "../profile-content";

type ProfileGuide = {
  description: string;
  items?: string[];
  action?: { label: string } & ({ href: Href } | { panel: ProfilePanel });
};

const guides: Partial<Record<ProfilePanel, ProfileGuide>> = {
  orders: {
    description:
      "Your order history is empty. In the demo Market, you can browse produce, save a shortlist, and create a listing.",
    action: { label: "Browse Market", href: "/(tabs)/market" },
  },
  wallet: {
    description:
      "Live balances and payments are unavailable in the demo. You can use Financial Management to plan the records you’ll need.",
    action: { label: "Open Financial Management", panel: "finance" },
  },
  community: {
    description:
      "The live forum is unavailable in the demo. Start with a question about crop care or harvest planning and save it in your service enquiries.",
    action: { label: "Ask an expert", href: serviceRoute("Expert support") },
  },
  schemes: {
    description:
      "Use the Government of India’s myScheme portal to find current programmes and review each programme’s eligibility and application steps.",
    items: [
      "Look for agriculture schemes available in your state.",
      "Check eligibility, deadlines, and required documents on the scheme page.",
    ],
  },
  referral: {
    description:
      "You can share an introduction to FarmEase with another grower. Referral rewards are unavailable in the demo.",
  },
  protection: {
    description:
      "Use regular field checks to spot signs of damage and keep a record to discuss with an adviser.",
    items: [
      "Record the date, field, crop stage, and visible changes.",
      "Compare photos from the same location on successive walks.",
      "Keep a separate log of equipment checks, repairs, and access issues.",
    ],
    action: { label: "Explore crop care", href: serviceRoute("Crop care") },
  },
  organic: {
    description:
      "Keep a field record to plan crop rotations and track changes in soil and crop conditions.",
    items: [
      "Record what grew in each plot and when you planted it.",
      "Keep dates and labels for materials you use in the field.",
      "Check any certification requirements with your certifier.",
    ],
    action: { label: "Review your fields", href: "/(tabs)/farm" },
  },
  finance: {
    description:
      "Set up a simple farm ledger to compare expenses, sales, and unpaid invoices by crop or season.",
    items: [
      "Track seed, labour, transport, and storage as separate expenses.",
      "Keep estimated harvest value separate from completed sales.",
      "Keep an invoice reference with each receipt or payment record.",
    ],
    action: { label: "View demo market listings", href: "/(tabs)/market" },
  },
  support: {
    description:
      "Use My Farm to manage field tasks, Market to shortlist or list produce, and Services to save enquiries. Open Expert support to draft a question about your farm.",
    action: {
      label: "Open Expert support",
      href: serviceRoute("Expert support"),
    },
  },
  about: {
    description:
      "FarmEase brings fieldwork, produce listings, and farm services together. This demo uses sample records. Profile changes and activity reset when the demo restarts.",
    action: { label: "Return to Home", href: "/(tabs)" },
  },
};

const invitation =
  "Try the FarmEase demo to organize field tasks, browse produce, and plan your next farm job.";

function ReferralInvitation() {
  const [status, setStatus] = useState("");
  const isWeb = Platform.OS === "web";

  async function shareInvitation() {
    setStatus("");
    try {
      if (isWeb) {
        await navigator.clipboard.writeText(invitation);
        setStatus("Invitation copied.");
      } else {
        await Share.share({ title: "FarmEase", message: invitation });
      }
    } catch {
      setStatus("Select the invitation text to copy it.");
    }
  }

  return (
    <>
      <Text selectable style={s.invitation}>
        {invitation}
      </Text>
      <FarmButton
        title={isWeb ? "Copy invitation" : "Share invitation"}
        onPress={() => void shareInvitation()}
      />
      {!!status && (
        <Text style={s.body} accessibilityLiveRegion="polite">
          {status}
        </Text>
      )}
    </>
  );
}

function ProfileSettings({
  profile,
  onSave,
}: {
  profile: ProfileIdentity;
  onSave: (profile: ProfileIdentity) => void;
}) {
  const [name, setName] = useState(profile.name);
  const [location, setLocation] = useState(profile.location);
  const [attempted, setAttempted] = useState(false);
  const nameValid = name.trim().length >= 2;
  const locationValid = location.trim().length >= 2;

  return (
    <>
      <Text style={s.body}>
        Choose the display name and location saved on this device.
      </Text>
      <FarmInput
        label="Display name"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        maxLength={44}
        error={
          attempted && !nameValid ? "Enter at least two characters." : undefined
        }
      />
      <FarmInput
        label="Farm location"
        value={location}
        onChangeText={setLocation}
        autoCapitalize="words"
        maxLength={64}
        error={
          attempted && !locationValid
            ? "Enter at least two characters."
            : undefined
        }
      />
      <FarmButton
        title="Save profile"
        onPress={() => {
          if (!nameValid || !locationValid) {
            setAttempted(true);
            return;
          }
          onSave({ name: name.trim(), location: location.trim() });
        }}
      />
    </>
  );
}

export function ProfilePanelContent({
  panel,
  profile,
  report,
  openPanel,
  openRoute,
  saveProfile,
  close,
  logout,
}: {
  panel: ProfilePanel;
  profile: ProfileIdentity;
  report: { label: string; value: string }[];
  openPanel: (panel: ProfilePanel) => void;
  openRoute: (href: Href) => void;
  saveProfile: (profile: ProfileIdentity) => void;
  close: () => void;
  logout: () => void;
}) {
  if (panel === "settings")
    return <ProfileSettings profile={profile} onSave={saveProfile} />;

  if (panel === "logout") {
    return (
      <>
        <Text style={s.body}>
          You’ll return to the login screen and end this demo session.
        </Text>
        <FarmButton title="Log Out" onPress={logout} />
        <FarmButton title="Stay in FarmEase" light onPress={close} />
      </>
    );
  }

  if (panel === "activity" || panel === "reports") {
    return (
      <>
        <Text style={s.body}>
          This summary updates as you complete tasks and add records in the
          demo.
        </Text>
        <View style={s.report}>
          {report.map(({ label, value }, index) => (
            <View key={label} style={[s.reportRow, index > 0 && s.divider]}>
              <Text style={s.reportLabel}>{label}</Text>
              <Text style={s.reportValue}>{value}</Text>
            </View>
          ))}
        </View>
        <FarmButton
          title="Open My Farm"
          onPress={() => openRoute("/(tabs)/farm")}
        />
      </>
    );
  }

  const guide = guides[panel];
  if (!guide) return null;
  const { action } = guide;

  return (
    <>
      <Text style={s.body}>{guide.description}</Text>
      {guide.items && (
        <View style={s.report}>
          {guide.items.map((item, index) => (
            <View key={item} style={[s.reportRow, index > 0 && s.divider]}>
              <Text style={s.step}>{index + 1}</Text>
              <Text style={s.reportLabel}>{item}</Text>
            </View>
          ))}
        </View>
      )}
      {panel === "schemes" && (
        <Link
          href="https://www.myscheme.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          style={s.portal}
        >
          Open the official myScheme portal ↗
        </Link>
      )}
      {panel === "referral" && <ReferralInvitation />}
      {action && (
        <FarmButton
          title={action.label}
          onPress={() => {
            if ("panel" in action) openPanel(action.panel);
            else openRoute(action.href);
          }}
        />
      )}
    </>
  );
}

const s = StyleSheet.create({
  body: { color: c.ink, fontSize: 15, lineHeight: 23 },
  report: {
    backgroundColor: c.white,
    paddingHorizontal: 12,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: c.line,
  },
  reportRow: {
    minHeight: 51,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 8,
  },
  divider: { borderTopWidth: 1, borderTopColor: c.line },
  reportLabel: { flex: 1, color: c.ink, fontSize: 14, lineHeight: 20 },
  reportValue: { color: c.forest, fontSize: 16, fontWeight: "700" },
  step: {
    color: c.forest,
    fontSize: 15,
    fontWeight: "700",
    backgroundColor: c.sage,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  portal: {
    color: c.forest,
    fontSize: 15,
    fontWeight: "700",
    textDecorationLine: "underline",
    paddingVertical: 12,
  },
  invitation: {
    color: c.forest,
    fontSize: 15,
    lineHeight: 22,
    backgroundColor: c.sage,
    padding: 13,
    borderRadius: 11,
  },
});
