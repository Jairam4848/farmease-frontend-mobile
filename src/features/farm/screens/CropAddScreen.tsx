import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Keyboard, Text } from "react-native";

import { FarmInput } from "@/features/dashboard/components/DashboardUI";
import { farmColors as c, positiveNumber } from "@/features/dashboard/theme";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";
import { type LandParcel } from "@/features/onboarding/flow-model";

import {
  FarmAction,
  FarmBlock,
  farmFlowStyles as ui,
} from "../components/FarmFlowUI";
import { FarmChoiceRows } from "../components/FarmChoiceRows";
import { FarmFormSheet } from "../components/FarmFormSheet";
import { isFarmDate, type FarmCropInput } from "../farm-model";
import { formatAcres } from "../field-format";

const plantingFields = [
  {
    name: "name",
    label: "Crop name",
    hint: "e.g. Cotton",
    length: 80,
    keyboardType: "default",
  },
  {
    name: "variety",
    label: "Variety",
    hint: "e.g. Enter the variety from the seed label",
    length: 80,
    keyboardType: "default",
  },
  {
    name: "acres",
    label: "Cultivation area in acres",
    hint: "e.g. 1.5",
    length: 12,
    keyboardType: "decimal-pad",
  },
] as const;
const dateFields = [
  { name: "sowDate", label: "Sowing date" },
  { name: "harvestDate", label: "Expected harvest date" },
] as const;

export function CropAddScreen() {
  const { parcelId } = useLocalSearchParams<{ parcelId?: string }>();
  const { account, busy, saveFarmCrop } = useOnboardingFlow();
  const parcels = account?.parcels ?? [];
  if (!parcels.length) {
    return (
      <FarmFormSheet title="Add crop" fallback="/(farm)/crops">
        <Text style={ui.body}>
          Register the land parcel where you’re growing this crop.
        </Text>
        <FarmAction
          label="Add land parcel"
          onPress={() => router.push("/(farm)/land-edit")}
        />
      </FarmFormSheet>
    );
  }
  return (
    <CropForm
      parcels={parcels}
      parcelId={parcelId}
      busy={busy}
      save={saveFarmCrop}
    />
  );
}

function CropForm({
  parcels,
  parcelId,
  busy,
  save,
}: {
  parcels: LandParcel[];
  parcelId?: string;
  busy: boolean;
  save: (input: FarmCropInput) => Promise<void>;
}) {
  const [draft, setDraft] = useState(() => ({
    parcelId: parcels.some((parcel) => parcel.id === parcelId)
      ? (parcelId ?? "")
      : parcels.length === 1
        ? parcels[0].id
        : "",
    name: "",
    variety: "",
    acres: "",
    sowDate: "",
    harvestDate: "",
    irrigationMethod: "",
    seedInfo: "",
  }));
  const [attempted, setAttempted] = useState(false);
  const [error, setError] = useState("");

  const parcel = parcels.find((item) => item.id === draft.parcelId);
  const acres = positiveNumber(draft.acres);
  const sowDate = draft.sowDate.trim();
  const harvestDate = draft.harvestDate.trim();
  const fieldErrors: Partial<Record<keyof typeof draft, string>> = {
    parcelId: parcel ? undefined : "Choose a land parcel.",
    name: draft.name.trim() ? undefined : "Enter the crop name.",
    variety: draft.variety.trim()
      ? undefined
      : "Enter a variety, or record it as unknown.",
    acres:
      acres === null
        ? "Enter a positive area with up to two decimal places."
        : parcel && acres > parcel.acres
          ? `This parcel has ${formatAcres(parcel.acres)}.`
          : undefined,
    sowDate: isFarmDate(sowDate)
      ? undefined
      : "Enter a valid date as YYYY-MM-DD.",
    harvestDate: !isFarmDate(harvestDate)
      ? "Enter a valid date as YYYY-MM-DD."
      : isFarmDate(sowDate) && harvestDate < sowDate
        ? "Choose a date on or after sowing."
        : undefined,
    irrigationMethod: draft.irrigationMethod.trim()
      ? undefined
      : "Enter the irrigation method.",
  };

  function update(field: keyof typeof draft, value: string) {
    setError("");
    setDraft((current) => ({ ...current, [field]: value }));
  }

  const hasFieldErrors = Object.values(fieldErrors).some(Boolean);

  async function submit() {
    if (busy) return;
    setAttempted(true);
    setError("");
    if (acres === null || hasFieldErrors) return;
    try {
      Keyboard.dismiss();
      await save({ ...draft, acres, sowDate, harvestDate });
      router.dismissTo("/(farm)/crops");
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not save this crop. Try again.",
      );
    }
  }

  return (
    <FarmFormSheet
      title="Add crop"
      fallback="/(farm)/crops"
      busy={busy}
      error={
        error ||
        (attempted && hasFieldErrors ? "Check the highlighted fields." : undefined)
      }
      action={{
        label: busy ? "Saving crop…" : "Save crop",
        onPress: () => void submit(),
      }}
    >
      <FarmBlock title="Land parcel">
        <FarmChoiceRows
          label="Select land parcel"
          options={parcels.map((item) => ({
            id: item.id,
            label: item.name,
            detail: `${item.location} · ${formatAcres(item.acres)}`,
          }))}
          value={draft.parcelId}
          disabled={busy}
          onChange={(value) => update("parcelId", value)}
        />
        {attempted && fieldErrors.parcelId ? (
          <Text
            accessibilityRole="alert"
            style={[ui.small, { color: c.error }]}
          >
            {fieldErrors.parcelId}
          </Text>
        ) : null}
      </FarmBlock>
      <FarmBlock title="Planting details">
        {plantingFields.map((field) => (
          <FarmInput
            key={field.name}
            label={field.label}
            placeholder={field.hint}
            keyboardType={field.keyboardType}
            maxLength={field.length}
            value={draft[field.name]}
            editable={!busy}
            error={attempted ? fieldErrors[field.name] : undefined}
            onChangeText={(value) => update(field.name, value)}
          />
        ))}
      </FarmBlock>
      <FarmBlock title="Schedule">
        {dateFields.map((field) => (
          <FarmInput
            key={field.name}
            label={field.label}
            placeholder="YYYY-MM-DD"
            autoCapitalize="none"
            maxLength={10}
            value={draft[field.name]}
            editable={!busy}
            error={attempted ? fieldErrors[field.name] : undefined}
            onChangeText={(value) => update(field.name, value)}
          />
        ))}
      </FarmBlock>
      <FarmBlock title="Irrigation and seeds">
        <FarmInput
          label="Irrigation method"
          placeholder="e.g. Drip or rainfed"
          maxLength={80}
          value={draft.irrigationMethod}
          editable={!busy}
          error={attempted ? fieldErrors.irrigationMethod : undefined}
          onChangeText={(value) => update("irrigationMethod", value)}
        />
        <FarmInput
          label="Seed information (optional)"
          placeholder="Supplier, batch, or seed saved on the farm"
          maxLength={200}
          value={draft.seedInfo}
          editable={!busy}
          onChangeText={(value) => update("seedInfo", value)}
        />
      </FarmBlock>
    </FarmFormSheet>
  );
}
