import { router } from "expo-router";
import { useState } from "react";
import { Keyboard, Text, View } from "react-native";

import { FarmInput } from "@/features/dashboard/components/DashboardUI";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";

import {
  SetupAction,
  SetupChoices,
  SetupError,
  SetupPage,
  setupClasses,
} from "../components/SetupUI";
import { useOnboardingFlow } from "../flow-context";
import {
  isValidEmail,
  type PersonalInfo,
  type RegistrationContact,
} from "../flow-model";

const languages = ["English", "Telugu", "Hindi"] as const;

export default function PersonalSetupScreen() {
  const { account, savePersonal, busy } = useOnboardingFlow();
  if (!account) return null;

  return (
    <PersonalForm
      key={account.phone}
      phone={account.phone}
      contact={account.registrationContact}
      personal={account.personal}
      save={savePersonal}
      busy={busy}
    />
  );
}

function PersonalForm({
  phone,
  contact,
  personal,
  save,
  busy,
}: {
  phone: string;
  contact?: RegistrationContact;
  personal: PersonalInfo | null;
  save: (info: PersonalInfo) => Promise<void>;
  busy: boolean;
}) {
  const [name, setName] = useState(personal?.name ?? contact?.name ?? "");
  const [email, setEmail] = useState(personal?.email ?? contact?.email ?? "");
  const [language, setLanguage] = useState(personal?.language ?? "English");
  const [nameError, setNameError] = useState<string>();
  const [emailError, setEmailError] = useState<string>();
  const [saveError, setSaveError] = useState<string | null>(null);
  const displayPhone = /^\d{10}$/.test(phone) ? `+91 ${phone}` : phone;

  async function submit() {
    if (busy) return;

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const missingName = cleanName.length < 2;
    const invalidEmail = Boolean(cleanEmail) && !isValidEmail(cleanEmail);

    setNameError(missingName ? "Enter your full name." : undefined);
    setEmailError(invalidEmail ? "Enter a valid email address." : undefined);
    setSaveError(null);
    if (missingName || invalidEmail) return;

    try {
      Keyboard.dismiss();
      await save({ name: cleanName, email: cleanEmail, language });
      router.navigate("/(setup)/farms");
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "Could not save your profile. Try again.",
      );
    }
  }

  return (
    <SetupPage
      step={2}
      title="Personal information"
      description="Review your contact details and choose your preferred language."
      onBack={() => router.dismissTo("/(setup)/welcome")}
      busy={busy}
    >
      <View className="flex-row items-center gap-2.5 rounded-[14px] rounded-tr-[5px] bg-[#E5ECDD] px-2.5 py-2">
        <View className="h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[9px] bg-[#D4E4C3]">
          <FarmIcon name="user" size={16} color="#315B47" />
        </View>
        <View className="min-w-0 flex-1 gap-0.5">
          <Text className={setupClasses.small}>Mobile number</Text>
          <Text className="text-[15px] font-semibold leading-[19px] tabular-nums text-[#203B30]">
            {displayPhone}
          </Text>
        </View>
      </View>
      <View className={setupClasses.surface}>
        <FarmInput
          label="Full name"
          placeholder="e.g. Lakshmi Reddy"
          value={name}
          editable={!busy}
          maxLength={100}
          autoCapitalize="words"
          autoComplete="name"
          error={nameError}
          onChangeText={(value) => {
            setName(value);
            setNameError(undefined);
          }}
        />
        <FarmInput
          label="Email (optional)"
          placeholder="e.g. name@example.com"
          value={email}
          editable={!busy}
          maxLength={254}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          error={emailError}
          onChangeText={(value) => {
            setEmail(value);
            setEmailError(undefined);
          }}
        />
        <SetupChoices
          compact
          label="Preferred language"
          options={languages}
          value={language}
          disabled={busy}
          onChange={setLanguage}
        />
      </View>
      <SetupError message={saveError} />
      <SetupAction
        label={busy ? "Saving profile…" : "Continue to farm registration"}
        disabled={busy}
        onPress={submit}
      />
    </SetupPage>
  );
}
