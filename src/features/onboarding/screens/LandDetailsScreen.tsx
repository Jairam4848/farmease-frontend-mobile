import { Redirect, router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Keyboard, View } from "react-native";

import { AuthField } from "@/features/auth/components/AuthField";
import {
  FarmIcon,
  type FarmIconName,
} from "@/features/dashboard/components/FarmIcon";
import { positiveNumber } from "@/features/dashboard/theme";

import {
  SetupAction,
  SetupChoices,
  SetupError,
  SetupPage,
  setupClasses,
} from "../components/SetupUI";
import { useOnboardingFlow } from "../flow-context";
import { type LandParcel, type LandParcelInput } from "../flow-model";

const tenures = ["Owned", "Leased", "Shared"] as const;

export default function LandDetailsScreen() {
  const { parcel } = useLocalSearchParams<{ parcel?: string }>();
  const { account, saveParcel, busy } = useOnboardingFlow();

  if (!account) return null;
  if (!account.personal) return <Redirect href="/(setup)/personal" />;

  const currentParcel = account.parcels.find((item) => item.id === parcel);
  if (parcel && !currentParcel) return <Redirect href="/(setup)/farms" />;

  return (
    <LandForm
      key={currentParcel?.id ?? "new"}
      parcel={currentParcel}
      save={saveParcel}
      busy={busy}
    />
  );
}

type FieldErrors = Partial<
  Record<"name" | "crop" | "acres" | "location", string>
>;

function LandForm({
  parcel,
  save,
  busy,
}: {
  parcel?: LandParcel;
  save: (input: LandParcelInput, id?: string) => Promise<void>;
  busy: boolean;
}) {
  const [name, setName] = useState(parcel?.name ?? "");
  const [crop, setCrop] = useState(parcel?.crop ?? "");
  const [acres, setAcres] = useState(parcel ? String(parcel.acres) : "");
  const [location, setLocation] = useState(parcel?.location ?? "");
  const [tenure, setTenure] = useState<LandParcelInput["tenure"]>(
    parcel?.tenure ?? "Owned",
  );
  const [fields, setFields] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);

  function clearField(field: keyof FieldErrors) {
    setFields((current) => ({ ...current, [field]: undefined }));
  }

  function returnToFarms() {
    router.dismissTo("/(setup)/farms");
  }

  async function submit() {
    if (busy) return;

    const cleaned = {
      name: name.trim(),
      crop: crop.trim(),
      location: location.trim(),
    };
    const parsedAcres = positiveNumber(acres);
    const fieldErrors: FieldErrors = {};
    if (!cleaned.name) fieldErrors.name = "Enter a name for this parcel.";
    if (!cleaned.crop)
      fieldErrors.crop =
        "Enter a crop or write Fallow if this field is unused.";
    if (parsedAcres === null)
      fieldErrors.acres =
        "Enter a positive area in acres with up to two decimal places.";
    if (!cleaned.location)
      fieldErrors.location = "Enter the parcel’s village, town or district.";

    setFields(fieldErrors);
    setError(null);
    if (parsedAcres === null || Object.keys(fieldErrors).length) return;

    try {
      Keyboard.dismiss();
      await save({ ...cleaned, acres: parsedAcres, tenure }, parcel?.id);
      returnToFarms();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not save this parcel. Try again.",
      );
    }
  }

  return (
    <SetupPage
      step={3}
      title={parcel ? "Edit land details" : "Land details"}
      description="Record the area and location of this field, along with what you grow there."
      onBack={returnToFarms}
      busy={busy}
    >
      <View className={setupClasses.surface}>
        <AuthField
          label="Farm or parcel name"
          leading={<LandFieldIcon name="home" />}
          placeholder="e.g. North field"
          value={name}
          editable={!busy}
          maxLength={100}
          error={fields.name}
          onChangeText={(value) => {
            setName(value);
            clearField("name");
          }}
        />
        <AuthField
          label="Crop"
          leading={<LandFieldIcon name="sprout" />}
          placeholder="e.g. Maize"
          value={crop}
          editable={!busy}
          maxLength={80}
          error={fields.crop}
          onChangeText={(value) => {
            setCrop(value);
            clearField("crop");
          }}
        />
        <AuthField
          label="Area in acres"
          leading={<LandFieldIcon name="services" />}
          placeholder="e.g. 2.5"
          value={acres}
          editable={!busy}
          maxLength={12}
          keyboardType="decimal-pad"
          error={fields.acres}
          onChangeText={(value) => {
            setAcres(value);
            clearField("acres");
          }}
        />
        <AuthField
          label="Village, town or district"
          leading={<LandFieldIcon name="pin" />}
          placeholder="e.g. Narsampet, Warangal"
          value={location}
          editable={!busy}
          maxLength={160}
          error={fields.location}
          onChangeText={(value) => {
            setLocation(value);
            clearField("location");
          }}
        />
        <SetupChoices
          compact
          label="Land tenure"
          options={tenures}
          value={tenure}
          disabled={busy}
          onChange={setTenure}
        />
      </View>
      <SetupError message={error} />
      <SetupAction
        label={busy ? "Saving parcel…" : "Save parcel"}
        icon="check"
        disabled={busy}
        onPress={submit}
      />
    </SetupPage>
  );
}

function LandFieldIcon({ name }: { name: FarmIconName }) {
  return (
    <View
      className="w-[30px] items-end justify-center"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <FarmIcon name={name} size={18} color="#718765" />
    </View>
  );
}
