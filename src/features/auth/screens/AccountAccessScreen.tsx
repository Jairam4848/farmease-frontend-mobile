import { router } from "expo-router";
import { Text } from "react-native";

import { FarmReveal } from "@/features/dashboard/components/FarmMotion";

import {
  PhoneAuthAction,
  PhoneAuthFrame,
  PhoneAuthHeading,
  PhoneAuthLink,
  phoneAuthStyles as ui,
} from "../components/PhoneAuthUI";

export function AccountAccessScreen() {
  return (
    <PhoneAuthFrame>
      <PhoneAuthHeading
        title="Welcome to FarmEase"
        detail="Choose how you want to access your farm."
        showPhoto
      />
      <FarmReveal style={ui.form} delay={65}>
        <PhoneAuthAction
          label="Create an account"
          onPress={() => router.navigate("/(auth)/register")}
        />
        <PhoneAuthLink
          label="Sign in to an existing account"
          onPress={() => router.navigate("/(auth)/login")}
        />
        <Text style={ui.note}>
          Demo accounts are saved on this device. Use the same mobile number to
          return to your farm.
        </Text>
      </FarmReveal>
    </PhoneAuthFrame>
  );
}
