import { Image } from "expo-image";
import { type Href } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { fieldGuides, type FieldGuide } from "../home-content";
import { farmColors as c, farmSerif } from "../theme";
import { FarmButton } from "./DashboardUI";
import { FarmIcon } from "./FarmIcon";
import { FarmPressable, FarmReveal } from "./FarmMotion";
import {
  WorkspaceAction,
  WorkspaceHeading,
  workspaceStyles,
} from "./FarmWorkspaceUI";

const guidePhoto = require("../../../../assets/images/farm/field-irrigation.jpg");

export function HomeGuideCard({ onOpen }: { onOpen: () => void }) {
  return (
    <FarmReveal style={s.section}>
      <WorkspaceHeading title="Field guide" />
      <FarmPressable accessibilityRole="button" onPress={onOpen} style={s.card}>
        <Image
          source={guidePhoto}
          contentFit="cover"
          accessible={false}
          style={s.photo}
        />
        <View style={s.copy}>
          <Text style={s.title}>Small steps for better records</Text>
          <Text style={s.description}>
            Field walks, harvest sales, and service planning.
          </Text>
          <View style={s.link}>
            <Text style={s.linkLabel}>Browse field guides</Text>
            <FarmIcon name="arrow" color={c.forest} size={16} />
          </View>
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
      <FarmReveal key="guide-index" style={workspaceStyles.list}>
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
    <FarmReveal key={guide.id} style={s.detail}>
      <Text style={s.body}>{guide.description}</Text>
      {guide.steps.map((step, index) => (
        <View key={step} style={s.step}>
          <Text style={s.stepNumber}>{index + 1}</Text>
          <Text style={[s.body, s.stepCopy]}>{step}</Text>
        </View>
      ))}
      <FarmButton title={guide.action} onPress={() => onNavigate(guide.href)} />
      <FarmPressable
        accessibilityRole="button"
        onPress={() => onSelect(null)}
        style={s.back}
      >
        <FarmIcon name="back" size={16} color={c.forest} />
        <Text style={s.linkLabel}>All field guides</Text>
      </FarmPressable>
    </FarmReveal>
  );
}

const s = StyleSheet.create({
  section: { gap: 9 },
  card: { borderRadius: 20, overflow: "hidden", backgroundColor: c.peach },
  photo: { aspectRatio: 3.3, width: "100%", backgroundColor: c.sage },
  copy: { padding: 17, gap: 6 },
  title: {
    color: c.ink,
    fontFamily: farmSerif,
    fontSize: 25,
    letterSpacing: -0.4,
  },
  description: { color: c.ink, fontSize: 14, lineHeight: 20 },
  link: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  linkLabel: {
    color: c.forest,
    fontSize: 14,
    fontWeight: "700",
    flexShrink: 1,
  },
  detail: { gap: 12 },
  step: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  stepNumber: {
    minWidth: 32,
    minHeight: 32,
    paddingHorizontal: 8,
    paddingVertical: 4,
    textAlign: "center",
    borderRadius: 8,
    backgroundColor: c.sage,
    color: c.forest,
    fontSize: 16,
    fontWeight: "700",
  },
  stepCopy: { flex: 1 },
  body: { color: c.ink, fontSize: 15, lineHeight: 22 },
  back: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 9,
    borderRadius: 12,
    backgroundColor: c.sage,
  },
});
