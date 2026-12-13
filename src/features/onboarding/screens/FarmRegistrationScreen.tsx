import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import { DashboardModal } from "@/features/dashboard/components/DashboardUI";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { farmSerif } from "@/features/dashboard/theme";

import {
  SetupAction,
  SetupError,
  SetupPage,
  setupClasses,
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
      <View className="flex-row flex-wrap overflow-hidden rounded-[15px] rounded-br-[5px] bg-[#193F32]">
        <View className="min-w-[108px] flex-1 gap-0.5 border-l border-[#456353] px-3 py-2">
          <Text
            className="text-[23px] leading-[26px] tabular-nums text-[#E7F2A7]"
            style={{ fontFamily: farmSerif }}
          >
            {parcels.length}
          </Text>
          <Text className="text-[12px] font-semibold leading-[17px] text-[#FFF8E9]">
            {parcels.length === 1 ? "Parcel added" : "Parcels added"}
          </Text>
        </View>
        <View className="min-w-[108px] flex-1 gap-0.5 border-l border-[#456353] px-3 py-2">
          <Text
            className="text-[23px] leading-[26px] tabular-nums text-[#E7F2A7]"
            style={{ fontFamily: farmSerif }}
          >
            {acresFormat.format(totalAcres)}
          </Text>
          <Text className="text-[12px] font-semibold leading-[17px] text-[#FFF8E9]">
            Total acres
          </Text>
        </View>
      </View>

      {parcels.length === 0 ? (
        <View className="flex-row items-center gap-2.5 rounded-[14px] rounded-tl-[5px] bg-[#F3E6D7] p-2.5">
          <View className="h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[9px] bg-[#E5EDD4]">
            <FarmIcon name="leaf" size={16} color="#315B47" />
          </View>
          <View className="min-w-0 flex-1 gap-0.5">
            <Text className="text-[14px] font-semibold leading-[18px] text-[#203B30]">
              Add your first parcel
            </Text>
            <Text className={setupClasses.small}>
              Enter its crop, acreage, location and land tenure.
            </Text>
          </View>
        </View>
      ) : (
        <View className="gap-2">
          {parcels.map((parcel) => (
            <FarmReveal
              animateLayout
              key={parcel.id}
              className="overflow-hidden rounded-[14px] rounded-tl-[5px] border border-[#DDE2D3] bg-[#FFFCF2]"
            >
              <View className="flex-row items-start gap-2.5 px-2.5 py-2">
                <View className="h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[9px] bg-[#E5EDD4]">
                  <FarmIcon name="leaf" size={16} color="#315B47" />
                </View>
                <View className="min-w-0 flex-1 gap-0.5">
                  <Text
                    accessibilityRole="header"
                    className="text-[14px] font-semibold leading-[18px] text-[#203B30]"
                  >
                    {parcel.name}
                  </Text>
                  <Text className={setupClasses.small}>
                    {parcel.crop} · {acresFormat.format(parcel.acres)}{" "}
                    {parcel.acres === 1 ? "acre" : "acres"} · {parcel.tenure}
                  </Text>
                  <Text className={setupClasses.small}>{parcel.location}</Text>
                </View>
              </View>
              <View className="flex-row flex-wrap items-center justify-end gap-x-2 border-t border-[#E4E6D7] bg-[#EEF0E3] px-2">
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
                  className="min-h-[44px] min-w-[44px] items-center justify-center px-2 active:opacity-70 disabled:opacity-50"
                >
                  <Text className="text-[12px] font-semibold text-[#244637]">
                    Edit
                  </Text>
                </FarmPressable>
                <FarmPressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${parcel.name}`}
                  disabled={busy}
                  onPress={() => setPendingRemoval(parcel)}
                  className="min-h-[44px] min-w-[44px] items-center justify-center px-2 active:opacity-70 disabled:opacity-50"
                >
                  <Text className="text-[12px] font-semibold text-[#85332D]">
                    Remove
                  </Text>
                </FarmPressable>
              </View>
            </FarmReveal>
          ))}
        </View>
      )}

      <View className={setupClasses.actions}>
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
          <Text className={setupClasses.body}>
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
