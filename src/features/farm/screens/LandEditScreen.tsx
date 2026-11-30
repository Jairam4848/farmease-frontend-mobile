import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Keyboard } from "react-native";

import { FarmInput } from "@/features/dashboard/components/DashboardUI";
import { positiveNumber } from "@/features/dashboard/theme";
import { SetupChoices } from "@/features/onboarding/components/SetupUI";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";
import {
  type LandParcel,
  type LandParcelInput,
} from "@/features/onboarding/flow-model";

import { FarmAction, FarmBlock } from "../components/FarmFlowUI";
import { FarmFormSheet } from "../components/FarmFormSheet";

const tenures = ["Owned", "Leased", "Shared"] as const;
const fields = [
  {
    name: "name",
    label: "Parcel name",
    placeholder: "e.g. North field",
    maxLength: 100,
    keyboardType: "default",
  },
  {
    name: "location",
    label: "Location",
    placeholder: "Village, town or district",
    maxLength: 160,
    keyboardType: "default",
  },
  {
    name: "acres",
    label: "Area in acres",
    placeholder: "e.g. 2.5",
    maxLength: 12,
    keyboardType: "decimal-pad",
  },
  {
    name: "crop",
    label: "Current crop or Fallow",
    placeholder: "e.g. Maize",
    maxLength: 80,
    keyboardType: "default",
  },
  {
    name: "soilType",
    label: "Soil type (optional)",
    placeholder: "e.g. Clay loam",
    maxLength: 80,
    keyboardType: "default",
  },
  {
    name: "irrigationSource",
    label: "Irrigation source (optional)",
    placeholder: "e.g. Borewell or rainfed",
    maxLength: 80,
    keyboardType: "default",
  },
] as const;

export function LandEditScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { account, busy, saveParcel } = useOnboardingFlow();
  const parcel = account?.parcels.find((item) => item.id === id);
  if (id && !parcel) {
    return (
      <FarmFormSheet title="Land parcel unavailable" fallback="/(farm)/lands">
        <FarmAction
          label="Open My Lands"
          onPress={() => router.dismissTo("/(farm)/lands")}
        />
      </FarmFormSheet>
    );
  }
  return (
    <LandForm
      key={parcel?.id ?? "new"}
      parcel={parcel}
      busy={busy}
      save={saveParcel}
    />
  );
}

function LandForm({
  parcel,
  busy,
  save,
}: {
  parcel: LandParcel | undefined;
  busy: boolean;
  save: (input: LandParcelInput, id?: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState(() => ({
    name: parcel?.name ?? "",
    location: parcel?.location ?? "",
    acres: parcel ? String(parcel.acres) : "",
    crop: parcel?.crop ?? "",
    soilType: parcel?.soilType ?? "",
    irrigationSource: parcel?.irrigationSource ?? "",
  }));
  const [tenure, setTenure] = useState<LandParcelInput["tenure"]>(
    parcel?.tenure ?? "Owned",
  );
  const [attempted, setAttempted] = useState(false);
  const [error, setError] = useState("");
  const acres = positiveNumber(draft.acres);
  const fieldErrors: Partial<Record<keyof typeof draft, string>> = {
    name: draft.name.trim() ? undefined : "Enter a name for the parcel.",
    location: draft.location.trim() ? undefined : "Enter the parcel location.",
    acres:
      acres === null
        ? "Enter an area above zero with up to two decimal places."
        : undefined,
    crop: draft.crop.trim() ? undefined : "Enter the crop or Fallow.",
  };

  const hasFieldErrors = Object.values(fieldErrors).some(Boolean);

  async function submit() {
    if (busy) return;
    setAttempted(true);
    setError("");
    if (acres === null || hasFieldErrors) return;
    try {
      Keyboard.dismiss();
      await save({ ...draft, acres, tenure }, parcel?.id);
      router.dismissTo(
        parcel
          ? { pathname: "/(farm)/land/[id]", params: { id: parcel.id } }
          : "/(farm)/lands",
      );
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not save this parcel. Try again.",
      );
    }
  }

  return (
    <FarmFormSheet
      title={parcel ? "Edit land details" : "Add land parcel"}
      fallback="/(farm)/lands"
      busy={busy}
      error={
        error ||
        (attempted && hasFieldErrors ? "Check the highlighted fields." : undefined)
      }
      action={{
        label: busy ? "Saving parcel…" : "Save parcel",
        onPress: () => void submit(),
      }}
    >
      <FarmBlock>
        {fields.map((field) => (
          <FarmInput
            key={field.name}
            label={field.label}
            placeholder={field.placeholder}
            keyboardType={field.keyboardType}
            maxLength={field.maxLength}
            value={draft[field.name]}
            editable={!busy}
            error={attempted ? fieldErrors[field.name] : undefined}
            onChangeText={(value) =>
              setDraft((current) => ({ ...current, [field.name]: value }))
            }
          />
        ))}
        <SetupChoices
          label="Land tenure"
          options={tenures}
          value={tenure}
          disabled={busy}
          onChange={setTenure}
        />
      </FarmBlock>
    </FarmFormSheet>
  );
}
