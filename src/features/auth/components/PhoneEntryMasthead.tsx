import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import { farmSerif } from "@/features/dashboard/theme";

const sunset = require("../../../../assets/images/auth/entry-sunset.jpg");
const fields = require("../../../../assets/images/auth/entry-landscape.jpg");

export type PhoneEntryMode = "login" | "register";

export function PhoneEntryMasthead({
  mode,
  onBack,
  busy,
}: {
  mode: PhoneEntryMode;
  onBack: () => void;
  busy: boolean;
}) {
  const registering = mode === "register";

  return (
    <View className="relative overflow-hidden bg-[#192326]">
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image
          source={sunset}
          contentFit="cover"
          contentPosition={{ left: "95%", top: "44%" }}
          accessible={false}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={
            registering
              ? ["#201426F0", "#23192CDD", "#2B193477", "#281D3200"]
              : ["#101C23EB", "#132122CC", "#15262670", "#15262600"]
          }
          locations={[0, 0.46, 0.73, 1]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
        <LinearGradient
          colors={["#1613266B", "#16132600"]}
          locations={[0, 0.78]}
          style={StyleSheet.absoluteFill}
        />
      </View>

      <View className="min-h-[194px] justify-between px-4 pb-[36px] pt-2">
        <View className="relative min-h-[46px] flex-row items-center">
          <FarmPressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            accessibilityState={{ disabled: busy }}
            disabled={busy}
            onPress={onBack}
            className="min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-white/30 bg-[#18192670] active:bg-[#181926CB] disabled:opacity-50"
          >
            <FarmIcon name="back" size={21} color="#FFFBF3" />
          </FarmPressable>
          <View className="min-w-0 flex-1 flex-row items-center justify-center gap-1.5 pl-2">
            <FarmIcon name="sprout" size={23} color="#D7DF74" />
            <Text className="shrink text-center text-[22px] font-bold tracking-[-0.5px] text-[#FFFBF3]">
              Farm<Text className="text-[#FFB14F]">Ease</Text>
            </Text>
          </View>
          <View className="w-[44px] shrink-0" />
        </View>

        <View className="mt-2 px-1">
          <View className="relative">
            <View
              aria-hidden
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              pointerEvents="none"
              className="gap-1 opacity-0"
            >
              <Text className={heading} style={styles.serif}>
                Create your account
              </Text>
              <Text className={subheading}>
                Start with your name and Indian mobile number.
              </Text>
            </View>
            <View className="absolute inset-0 gap-1">
              <Text
                accessibilityRole="header"
                className={heading}
                style={registering ? styles.serif : undefined}
              >
                {registering ? "Create your account" : "Welcome back!"}
              </Text>
              <Text className={subheading}>
                {registering
                  ? "Start with your name and Indian mobile number."
                  : "Your farm journey starts here."}
              </Text>
            </View>
          </View>
          <View className="mt-1.5 h-[3px] w-[52px] rounded-full bg-[#F4A34D]" />
        </View>
      </View>
    </View>
  );
}

export function PhoneEntryLandscape({ mode }: { mode: PhoneEntryMode }) {
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={
        mode === "register"
          ? "relative min-h-[76px] grow overflow-hidden bg-[#F8EDDB]"
          : "relative min-h-[94px] grow overflow-hidden bg-[#F8EDDB]"
      }
    >
      <Image
        source={fields}
        contentFit="cover"
        contentPosition={{ left: "50%", top: "100%" }}
        accessible={false}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={["#FFF6E7", "#FFF6E700"]}
        locations={[0, 0.48]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const heading =
  "text-[28px] font-bold leading-[33px] tracking-[-0.65px] text-[#FFFBF3]";
const subheading = "max-w-[78%] text-[13px] leading-[18px] text-[#FFF2DF]";

const styles = StyleSheet.create({ serif: { fontFamily: farmSerif } });
