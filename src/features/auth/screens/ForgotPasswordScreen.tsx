import { router } from "expo-router";

import {
  PhoneAuthAction,
  PhoneAuthFrame,
  PhoneAuthHeading,
} from "../components/PhoneAuthUI";

export function ForgotPasswordScreen() {
  const goToSignIn = () => router.replace("/(auth)/login");
  return (
    <PhoneAuthFrame onBack={goToSignIn}>
      <PhoneAuthHeading
        title="Sign-in help"
        detail="This demo uses a practice code in place of a password. Enter the mobile number used to create your demo account on this device."
      />
      <PhoneAuthAction label="Go to sign in" onPress={goToSignIn} />
    </PhoneAuthFrame>
  );
}
