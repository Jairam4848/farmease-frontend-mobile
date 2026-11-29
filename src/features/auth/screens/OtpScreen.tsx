import { Redirect, router } from "expo-router";
import { useEffect, useId, useState } from "react";
import { Keyboard, StyleSheet, Text, TextInput, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmReveal } from "@/features/dashboard/components/FarmMotion";
import { farmColors as c } from "@/features/dashboard/theme";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";
import { DEMO_OTP, MAX_OTP_ATTEMPTS } from "@/features/onboarding/flow-model";

import {
  PhoneAuthAction,
  PhoneAuthError,
  PhoneAuthFrame,
  PhoneAuthHeading,
  PhoneAuthLink,
  phoneAuthStyles as ui,
} from "../components/PhoneAuthUI";

export function OtpScreen() {
  const fieldId = useId();
  const { account, busy, challenge, verifyCode, resendCode, cancelCode } =
    useOnboardingFlow();
  const [code, setCode] = useState("");
  const [now, setNow] = useState(Date.now);
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState("");
  const hasChallenge = challenge !== null;

  useEffect(() => {
    if (!hasChallenge) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [hasChallenge]);

  if (account) return null;
  if (!challenge) return <Redirect href="/(auth)/access" />;

  const { phone, mode, expiresAt, resendAt, attempts } = challenge;
  const formattedPhone = phone.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2");
  const remaining = Math.max(0, Math.ceil((expiresAt - now) / 1000));
  const resendWait = Math.max(0, Math.ceil((resendAt - now) / 1000));
  const locked = attempts >= MAX_OTP_ATTEMPTS;
  const canVerify = !busy && !locked && remaining > 0;
  const clock = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;

  function changeNumber() {
    if (busy) return;
    Keyboard.dismiss();
    router.dismissTo(
      mode === "register" ? "/(auth)/register" : "/(auth)/login",
    );
    cancelCode();
  }

  function resend() {
    if (busy || resendWait > 0) return;
    setNotice("");
    try {
      resendCode();
      setNow(Date.now());
      setCode("");
      setError(undefined);
      setNotice("Demo code refreshed.");
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Try requesting a new code again.",
      );
    }
  }

  async function verify() {
    if (!canVerify) return;
    setNotice("");
    if (code.length !== DEMO_OTP.length) {
      setError("Enter all six digits of the demo code.");
      return;
    }
    try {
      await verifyCode(code);
    } catch (failure) {
      setError(
        failure instanceof Error ? failure.message : "Try the demo code again.",
      );
    }
  }

  return (
    <PhoneAuthFrame onBack={changeNumber}>
      <PhoneAuthHeading
        title="Enter the code"
        detail={`Confirm your mobile number, ${formattedPhone}.`}
      />
      <FarmReveal delay={65} style={s.demoCard}>
        <View style={s.demoIcon}>
          <FarmIcon name="shield" size={21} color={c.forest} />
        </View>
        <View style={s.demoCopy}>
          <Text style={s.demoTitle}>Demo code</Text>
          <Text selectable style={s.demoCode}>
            {DEMO_OTP}
          </Text>
          <Text style={ui.note}>
            Use this code to continue on this device. No SMS is sent.
          </Text>
        </View>
      </FarmReveal>
      <FarmReveal delay={95} style={ui.form} animateLayout>
        <View style={ui.field}>
          <Text style={ui.label}>Six-digit code</Text>
          <View
            style={[
              ui.inputFrame,
              focused && ui.inputFocused,
              !!error && ui.inputInvalid,
            ]}
          >
            <TextInput
              nativeID={`farmease-auth-input-${fieldId}`}
              accessibilityLabel="Six-digit code"
              keyboardType="number-pad"
              inputMode="numeric"
              underlineColorAndroid="transparent"
              returnKeyType="go"
              autoComplete="off"
              autoCorrect={false}
              style={[ui.input, s.input]}
              placeholder="000000"
              placeholderTextColor={c.muted}
              value={code}
              editable={canVerify}
              onChangeText={(value) => {
                setCode(value.replace(/\D/g, "").slice(0, DEMO_OTP.length));
                setError(undefined);
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onSubmitEditing={() => void verify()}
            />
          </View>
          <PhoneAuthError message={locked ? undefined : error} />
        </View>
        <Text style={ui.note}>
          {locked
            ? "Too many incorrect attempts. Request a new demo code."
            : remaining
              ? `Code expires in ${clock}.`
              : "This code has expired. Request a new demo code."}
        </Text>
        <PhoneAuthAction
          label={busy ? "Checking code…" : "Verify code"}
          disabled={!canVerify}
          onPress={() => void verify()}
        />
        <View style={s.recovery}>
          <PhoneAuthLink
            label={resendWait ? `Resend in ${resendWait}s` : "Resend code"}
            onPress={resend}
            disabled={busy || resendWait > 0}
          />
          <PhoneAuthLink
            label="Change number"
            onPress={changeNumber}
            disabled={busy}
          />
        </View>
        {notice && (
          <Text accessibilityLiveRegion="polite" style={s.notice}>
            {notice}
          </Text>
        )}
      </FarmReveal>
    </PhoneAuthFrame>
  );
}

const s = StyleSheet.create({
  demoCard: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
    borderRadius: 15,
    backgroundColor: c.sage,
    padding: 14,
  },
  demoIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: c.white,
    justifyContent: "center",
    alignItems: "center",
  },
  demoCopy: { flex: 1, gap: 3 },
  demoTitle: { color: c.ink, fontSize: 14, fontWeight: "700" },
  demoCode: {
    color: c.forest,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 3,
    fontVariant: ["tabular-nums"],
  },
  input: { letterSpacing: 3, fontVariant: ["tabular-nums"] },
  recovery: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: 17,
    alignItems: "center",
  },
  notice: { color: c.forest, fontSize: 14, fontWeight: "600" },
});
