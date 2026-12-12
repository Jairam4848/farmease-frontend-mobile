import { Image } from "expo-image";
import { type Href } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { fieldGuides, type FieldGuide } from "../home-content";
import { farmColors as c } from "../theme";
import { FarmButton } from "./DashboardUI";
import { FarmIcon } from "./FarmIcon";
import { FarmPressable, FarmReveal } from "./FarmMotion";
import { WorkspaceAction } from "./FarmWorkspaceUI";

const guidePhoto = require("../../../../assets/images/farm/field-irrigation.jpg");

export function HomeGuideCard({ onOpen }: { onOpen: () => void }) {
  return (
    <FarmReveal>
      <FarmPressable
        accessibilityRole="button"
        accessibilityLabel="Browse field guides"
        onPress={onOpen}
        className="min-h-[62px] flex-row items-center gap-2 overflow-hidden rounded-[15px] rounded-bl-[6px] border border-[#E4D9B9] bg-[#FAF2DB] pl-2.5"
      >
        <View className="min-w-0 flex-1 py-1.5">
          <View className="flex-row items-center gap-1.5">
            <Text
              accessibilityRole="header"
              className="min-w-0 shrink text-[14px] font-semibold leading-[18px] text-[#523E2A]"
            >
              Field guide
            </Text>
            <FarmIcon name="arrow" color="#795B39" size={12} />
          </View>
          <Text className="text-[11px] leading-[15px] text-[#624F39]">
            Field walks, harvest sales, and service planning.
          </Text>
        </View>
        <View className="relative w-[61px] shrink-0 self-stretch bg-[#D9DEC6]">
          <Image
            source={guidePhoto}
            contentFit="cover"
            accessible={false}
            style={StyleSheet.absoluteFill}
          />
        </View>
      </FarmPressable>
    </FarmReveal>
  );
}
export function HomeGuidePanel({
  guide,
  onSelect,
  onNavigate,
}: {
  guide: FieldGuide | null;
  onSelect: (value: FieldGuide | null) => void;
  onNavigate: (destination: Href) => void;
}) {
  if (!guide) {
    return (
      <FarmReveal
        key="guide-index"
        className="rounded-xl border border-farm-line bg-farm-surface px-3"
      >
        {fieldGuides.map((item, index) => (
          <WorkspaceAction
            key={item.id}
            icon={
              item.id === "field-walk"
                ? "leaf"
                : item.id === "harvest"
                  ? "market"
                  : "services"
            }
            title={item.title}
            detail={item.description}
            divider={index > 0}
            onPress={() => onSelect(item)}
          />
        ))}
      </FarmReveal>
    );
  }

  return (
    <FarmReveal key={guide.id} className="gap-2.5">
      <Text className="text-[14px] leading-5 text-farm-ink">
        {guide.description}
      </Text>
      {guide.steps.map((step, index) => (
        <View key={step} className="flex-row items-start gap-2">
          <Text className="min-w-7 rounded-md bg-farm-sage px-2 py-1 text-center text-[13px] font-semibold text-farm-forest">
            {index + 1}
          </Text>
          <Text className="min-w-0 flex-1 text-[13px] leading-[19px] text-farm-ink">
            {step}
          </Text>
        </View>
      ))}
      <FarmButton title={guide.action} onPress={() => onNavigate(guide.href)} />
      <FarmPressable
        accessibilityRole="button"
        onPress={() => onSelect(null)}
        className="min-h-[44px] flex-row items-center gap-1.5 rounded-xl bg-farm-sage px-2.5 py-1.5"
      >
        <FarmIcon name="back" size={14} color={c.forest} />
        <Text className="shrink text-[13px] font-semibold text-farm-forest">
          All field guides
        </Text>
      </FarmPressable>
    </FarmReveal>
  );
}
