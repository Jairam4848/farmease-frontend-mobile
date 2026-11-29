import { Redirect, router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { DashboardModal } from "@/features/dashboard/components/DashboardUI";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { farmColors as c, farmSerif } from "@/features/dashboard/theme";

import {
  SetupAction,
  SetupError,
  SetupPage,
  setupStyles,
} from "../components/SetupUI";
import { useOnboardingFlow } from "../flow-context";
import { type LandParcel } from "../flow-model";

const acresFormat = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

export default function FarmRegistrationScreen() {
  const { account, removeParcel, busy } = useOnboardingFlow();
  const [pendingRemoval, setPendingRemoval] = useState<LandParcel | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!account) return null;
  if (!account.personal) return <Redirect href="/(setup)/personal" />;

  const { parcels } = account;
  const totalAcres = parcels.reduce((total, parcel) => total + parcel.acres, 0);

  async function confirmRemoval() {
    if (!pendingRemoval || busy) return;
    setError(null);

    try {
      await removeParcel(pendingRemoval.id);
      setPendingRemoval(null);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not remove this parcel. Try again.",
      );
    }
  }

  function closeRemoval() {
    if (busy) return;
    setError(null);
    setPendingRemoval(null);
  }

  return (
    <SetupPage
      step={3}
      title="Farm registration"
      description="Add a separate parcel for each field you want to manage. You can review and edit them before continuing."
      onBack={() => router.dismissTo("/(setup)/personal")}
      busy={busy}
    >
      <View style={s.ledger}>
        <View style={s.ledgerCopy}>
          <Text style={s.ledgerNumber}>{parcels.length}</Text>
          <Text style={s.ledgerLabel}>
            {parcels.length === 1 ? "Parcel added" : "Parcels added"}
          </Text>
        </View>
        <View style={s.ledgerCopy}>
          <Text style={s.ledgerNumber}>{acresFormat.format(totalAcres)}</Text>
          <Text style={s.ledgerLabel}>Total acres</Text>
        </View>
      </View>

      {parcels.length === 0 ? (
        <View style={[setupStyles.surface, s.empty]}>
          <View style={s.parcelIcon}>
            <FarmIcon name="leaf" size={21} color={c.forest} />
          </View>
          <View style={s.parcelCopy}>
            <Text style={s.parcelName}>Add your first parcel</Text>
            <Text style={setupStyles.small}>
              Enter its crop, acreage, location and land tenure.
            </Text>
          </View>
        </View>
      ) : (
        <View style={s.parcels}>
          {parcels.map((parcel) => (
            <FarmReveal
              animateLayout
              key={parcel.id}
              style={setupStyles.surface}
            >
              <View style={s.parcelTop}>
                <View style={s.parcelIcon}>
                  <FarmIcon name="leaf" size={20} color={c.forest} />
                </View>
                <View style={s.parcelCopy}>
                  <Text accessibilityRole="header" style={s.parcelName}>
                    {parcel.name}
                  </Text>
                  <Text style={setupStyles.small}>
                    {parcel.crop} · {acresFormat.format(parcel.acres)}{" "}
                    {parcel.acres === 1 ? "acre" : "acres"} · {parcel.tenure}
                  </Text>
                  <Text style={setupStyles.small}>{parcel.location}</Text>
                </View>
              </View>
              <View style={s.parcelActions}>
                <FarmPressable
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${parcel.name}`}
                  disabled={busy}
                  onPress={() =>
                    router.push({
                      pathname: "/(setup)/land",
                      params: { parcel: parcel.id },
                    })
                  }
                  style={s.smallAction}
                >
                  <Text style={s.actionLabel}>Edit</Text>
                </FarmPressable>
                <FarmPressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${parcel.name}`}
                  disabled={busy}
                  onPress={() => setPendingRemoval(parcel)}
                  style={s.smallAction}
                >
                  <Text style={[s.actionLabel, s.removeLabel]}>Remove</Text>
                </FarmPressable>
              </View>
            </FarmReveal>
          ))}
        </View>
      )}

      <View style={setupStyles.actions}>
        <SetupAction
          label="Add a land parcel"
          icon="plus"
          secondary={parcels.length > 0}
          disabled={busy}
          onPress={() => router.push("/(setup)/land")}
        />
        {parcels.length > 0 && (
          <SetupAction
            label="Continue to location"
            disabled={busy}
            onPress={() => router.navigate("/(setup)/location")}
          />
        )}
      </View>

      <DashboardModal
        title="Remove parcel?"
        visible={pendingRemoval !== null}
        onClose={closeRemoval}
      >
        {pendingRemoval && (
          <Text style={setupStyles.body}>
            Remove {pendingRemoval.name} from your farm registration?
          </Text>
        )}
        <SetupError message={error} />
        <SetupAction
          label={busy ? "Removing…" : "Remove parcel"}
          disabled={busy}
          icon="close"
          onPress={confirmRemoval}
        />
        <SetupAction
          label="Keep parcel"
          disabled={busy}
          secondary
          icon="back"
          onPress={closeRemoval}
        />
      </DashboardModal>
    </SetupPage>
  );
}

const s = StyleSheet.create({
  ledger: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    padding: 15,
    borderRadius: 15,
    borderTopRightRadius: 31,
    backgroundColor: c.forest,
  },
  ledgerCopy: { flexGrow: 1, flexBasis: 106, gap: 2 },
  ledgerNumber: {
    color: c.lime,
    fontFamily: farmSerif,
    fontSize: 29,
    fontVariant: ["tabular-nums"],
  },
  ledgerLabel: { color: c.white, fontSize: 13, fontWeight: "600" },
  empty: { flexDirection: "row", alignItems: "center", gap: 11 },
  parcels: { gap: 10 },
  parcelTop: { flexDirection: "row", alignItems: "flex-start", gap: 11 },
  parcelIcon: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: c.sage,
    alignItems: "center",
    justifyContent: "center",
  },
  parcelCopy: { flex: 1, gap: 3 },
  parcelName: { color: c.ink, fontSize: 16, fontWeight: "700" },
  parcelActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: 10,
    borderTopWidth: 1,
    borderColor: c.line,
    alignItems: "center",
  },
  smallAction: {
    minHeight: 44,
    minWidth: 44,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  actionLabel: { color: c.forest, fontSize: 14, fontWeight: "700" },
  removeLabel: { color: c.error },
});
