import { router } from "expo-router";
import { useState } from "react";
import { Keyboard, StyleSheet, Text, View } from "react-native";

import { FarmInput } from "@/features/dashboard/components/DashboardUI";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { farmColors as c } from "@/features/dashboard/theme";

import {
  SetupAction,
  SetupChoices,
  SetupError,
  SetupPage,
  setupStyles,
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
      <View style={s.phonePanel}>
        <FarmIcon name="user" size={21} color={c.forest} />
        <View style={s.phoneCopy}>
          <Text style={setupStyles.small}>Mobile number</Text>
          <Text style={s.phone}>{displayPhone}</Text>
        </View>
      </View>
      <View style={setupStyles.surface}>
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

const s = StyleSheet.create({
  phonePanel: {
    flexDirection: "row",
    gap: 11,
    alignItems: "center",
    backgroundColor: c.sage,
    borderRadius: 13,
    padding: 12,
  },
  phoneCopy: { flex: 1, gap: 2 },
  phone: {
    color: c.ink,
    fontSize: 16,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
});
