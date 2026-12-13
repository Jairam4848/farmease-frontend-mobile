import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  type TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";
import { getRegistrationContactErrors } from "@/features/onboarding/flow-model";

import { AuthField } from "../components/AuthField";
import {
  PhoneEntryLandscape,
  PhoneEntryMasthead,
  type PhoneEntryMode,
} from "../components/PhoneEntryMasthead";

const modes = [
  { mode: "login", label: "Sign in", icon: "user", route: "/(auth)/login" },
  {
    mode: "register",
    label: "Create an account",
    icon: "clipboard",
    route: "/(auth)/register",
  },
] as const;

export function PhoneEntryScreen({ mode }: { mode: PhoneEntryMode }) {
  const { requestCode, busy } = useOnboardingFlow();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [contactErrors, setContactErrors] =
    useState<ReturnType<typeof getRegistrationContactErrors>>();
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string>();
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
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.fill}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View className="mx-auto w-full max-w-[510px] grow overflow-hidden bg-[#FFF6E7] sm:rounded-[26px]">
            <PhoneEntryMasthead
              mode={mode}
              busy={busy}
              onBack={() => router.dismissTo("/(auth)/access")}
            />

            <View className="-mt-[25px] rounded-tl-[42px] rounded-tr-[34px] bg-[#FFF6E7] px-[19px] pb-[14px] pt-[12px]">
              <View className="mb-[11px] flex-row border-b border-[#DFD0BA]">
                {modes.map((item) => {
                  const selected = mode === item.mode;
                  return (
                    <FarmPressable
                      key={item.mode}
                      accessibilityRole="button"
                      accessibilityLabel={
                        selected ? item.label + ", current page" : item.label
                      }
                      accessibilityState={{ selected, disabled: busy }}
                      disabled={busy}
                      onPress={() => {
                        if (selected) return;
                        Keyboard.dismiss();
                        router.replace(item.route);
                      }}
                      className={
                        "relative min-h-[44px] min-w-0 flex-1 flex-row flex-wrap items-center justify-center gap-1.5 px-1 pb-2 pt-1 active:opacity-70 disabled:opacity-50"
                      }
                    >
                      {item.mode === "login" && (
                        <View
                          pointerEvents="none"
                          className="absolute bottom-[9px] right-0 top-[9px] w-px bg-[#DFD0BA]"
                        />
                      )}
                      {selected && (
                        <View
                          pointerEvents="none"
                          className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-full bg-[#BC581A]"
                        />
                      )}
                      <FarmIcon
                        name={item.icon}
                        size={16}
                        color={selected ? "#A54413" : "#625F55"}
                      />
                      <Text
                        className={
                          "shrink text-center text-[13px] font-semibold leading-[18px] " +
                          (selected ? "text-[#793312]" : "text-[#56544B]")
                        }
                      >
                        {item.label}
                      </Text>
                    </FarmPressable>
                  );
                })}
              </View>

              <FarmReveal className="gap-[10px]" delay={45} animateLayout>
                {!registering && (
                  <View className="gap-0.5">
                    <Text
                      accessibilityRole="header"
                      className="text-[19px] font-bold leading-6 tracking-[-0.45px] text-[#20291E]"
                    >
                      Let’s get started
                    </Text>
                    <Text className="text-[13px] leading-[18px] text-[#525247]">
                      Sign in or create your farmer account.
                    </Text>
                  </View>
                )}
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
                          (current) =>
                            current && { ...current, name: undefined },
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
                          (current) =>
                            current && { ...current, email: undefined },
                        );
                      }}
                    />
                  </>
                )}
                <AuthField
                  inputRef={phoneInput}
                  label="Mobile number"
                  leading={
                    <Text
                      className="border-r border-[#D6C7B4] px-2.5 py-1 text-[14px] font-semibold text-[#273029]"
                      accessible={false}
                    >
                      +91
                    </Text>
                  }
                  editable={!busy}
                  error={error}
                  accessibilityHint="Enter your ten-digit Indian mobile number"
                  autoComplete="tel-national"
                  inputMode="tel"
                  keyboardType="phone-pad"
                  returnKeyType="go"
                  placeholder="Enter 10 digits"
                  value={phone}
                  onChangeText={(value) => {
                    setPhone(value);
                    setError(undefined);
                  }}
                  maxLength={24}
                  onSubmitEditing={next}
                />

                <View className="gap-[10px]">
                  <View className="flex-row items-center gap-2 rounded-[10px] bg-[#F7E3BB] px-[10px] py-[8px]">
                    <FarmIcon name="shield" size={18} color="#9A4615" />
                    <Text className="min-w-0 flex-1 text-[12px] leading-[16px] text-[#624622]">
                      A practice code appears next. No SMS is sent in demo mode.
                    </Text>
                  </View>

                  <FarmPressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: busy }}
                    disabled={busy}
                    onPress={next}
                    className={
                      "relative min-h-[48px] flex-row items-center justify-center gap-2 overflow-hidden rounded-[12px] px-3 py-2 active:opacity-85 disabled:opacity-50 " +
                      (registering ? "bg-[#322638]" : "bg-[#A64212]")
                    }
                  >
                    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
                      <LinearGradient
                        colors={
                          registering
                            ? ["#382A3F", "#241B2E"]
                            : ["#B84A13", "#8F2F0D"]
                        }
                        style={StyleSheet.absoluteFill}
                      />
                    </View>
                    <View className="w-[18px]" />
                    <Text className="min-w-0 flex-1 text-center text-[15px] font-bold leading-[20px] text-[#FFFDF7]">
                      {registering ? "Register now" : "Continue to code"}
                    </Text>
                    <FarmIcon name="forward" size={18} color="#FFCA7A" />
                  </FarmPressable>
                </View>
              </FarmReveal>
            </View>
            <PhoneEntryLandscape mode={mode} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F2EAE1" },
  fill: { flex: 1 },
  scrollContent: { flexGrow: 1 },
});
