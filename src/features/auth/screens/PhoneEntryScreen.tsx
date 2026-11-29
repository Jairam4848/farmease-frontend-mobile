import { router } from "expo-router";
import { useId, useRef, useState } from "react";
import { Keyboard, StyleSheet, Text, TextInput, View } from "react-native";

import { FarmReveal } from "@/features/dashboard/components/FarmMotion";
import { farmColors as c } from "@/features/dashboard/theme";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";
import { getRegistrationContactErrors } from "@/features/onboarding/flow-model";

import { AuthField } from "../components/AuthField";
import {
  PhoneAuthAction,
  PhoneAuthError,
  PhoneAuthFrame,
  PhoneAuthHeading,
  PhoneAuthLink,
  phoneAuthStyles as ui,
} from "../components/PhoneAuthUI";

export function PhoneEntryScreen({ mode }: { mode: "login" | "register" }) {
  const { requestCode, busy } = useOnboardingFlow();
  const fieldId = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [contactErrors, setContactErrors] =
    useState<ReturnType<typeof getRegistrationContactErrors>>();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string>();
  const [focused, setFocused] = useState(false);
  const registering = mode === "register";
  const emailInput = useRef<TextInput>(null);
  const phoneInput = useRef<TextInput>(null);

  function next() {
    if (busy) return;
    const contact = registering ? { name, email } : undefined;
    if (contact) {
      const errors = getRegistrationContactErrors(contact);
      setContactErrors(errors);
      if (errors.name || errors.email) return;
    }
    try {
      requestCode(phone, mode, contact);
      setError(undefined);
      Keyboard.dismiss();
      router.push("/(auth)/otp");
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Check the mobile number and try again.",
      );
    }
  }

  return (
    <PhoneAuthFrame
      onBack={registering ? () => router.replace("/(auth)/login") : undefined}
    >
      <PhoneAuthHeading
        title={registering ? "Create your account" : "Sign in to FarmEase"}
        detail={
          registering
            ? "Add your contact details and the Indian mobile number you’ll use to sign in."
            : "Enter your Indian mobile number to open your farm account."
        }
        showPhoto
      />
      <FarmReveal style={ui.form} delay={70} animateLayout>
        {registering && (
          <>
            <AuthField
              label="Full name"
              placeholder="Enter your name"
              value={name}
              editable={!busy}
              error={contactErrors?.name}
              autoComplete="name"
              autoCapitalize="words"
              maxLength={100}
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => emailInput.current?.focus()}
              onChangeText={(value) => {
                setName(value);
                setContactErrors(
                  (current) => current && { ...current, name: undefined },
                );
              }}
            />
            <AuthField
              inputRef={emailInput}
              label="Email address (optional)"
              placeholder="name@example.com"
              value={email}
              editable={!busy}
              error={contactErrors?.email}
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              maxLength={254}
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => phoneInput.current?.focus()}
              onChangeText={(value) => {
                setEmail(value);
                setContactErrors(
                  (current) => current && { ...current, email: undefined },
                );
              }}
            />
          </>
        )}
        <View style={ui.field}>
          <Text style={ui.label}>Mobile number</Text>
          <View
            style={[
              ui.inputFrame,
              focused && ui.inputFocused,
              !!error && ui.inputInvalid,
            ]}
          >
            <Text style={s.prefix} accessible={false}>
              +91
            </Text>
            <TextInput
              ref={phoneInput}
              nativeID={`farmease-auth-input-${fieldId}`}
              editable={!busy}
              accessibilityLabel="Mobile number"
              accessibilityHint="Enter your ten-digit Indian mobile number"
              autoComplete="tel-national"
              inputMode="tel"
              keyboardType="phone-pad"
              underlineColorAndroid="transparent"
              returnKeyType="go"
              style={ui.input}
              placeholder="Enter 10 digits"
              placeholderTextColor={c.muted}
              value={phone}
              onChangeText={(value) => {
                setPhone(value);
                setError(undefined);
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              maxLength={24}
              onSubmitEditing={next}
            />
          </View>
          <PhoneAuthError message={error} />
        </View>
        <Text style={ui.note}>
          FarmEase is in demo mode. You’ll see a practice code on the next
          screen. No SMS is sent.
        </Text>
        <PhoneAuthAction
          label="Continue to code"
          disabled={busy}
          onPress={next}
        />
      </FarmReveal>
      <View style={s.switchRow}>
        <Text style={ui.note}>
          {registering ? "Already using FarmEase?" : "New to FarmEase?"}
        </Text>
        <PhoneAuthLink
          label={registering ? "Sign in" : "Create an account"}
          disabled={busy}
          onPress={() =>
            router.replace(registering ? "/(auth)/login" : "/(auth)/register")
          }
        />
      </View>
    </PhoneAuthFrame>
  );
}

const s = StyleSheet.create({
  prefix: {
    color: c.forest,
    fontSize: 16,
    fontWeight: "700",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRightWidth: 1,
    borderRightColor: c.line,
  },
  switchRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 7,
  },
});
