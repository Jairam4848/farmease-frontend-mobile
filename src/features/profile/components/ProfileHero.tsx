import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";

import { type ProfileIdentity } from "../profile-content";

const portrait = require("../../../../assets/images/home/farmer.jpg");
const landscape = require("../../../../assets/images/farm/tractor-field.jpg");
const warmWash = require("../assets/hero-wash.png");

export function ProfileHero({
  profile,
  pageWidth,
  inset,
  largeText,
  onEdit,
}: {
  profile: ProfileIdentity;
  pageWidth: number;
  inset: number;
  largeText: boolean;
  onEdit: () => void;
}) {
  const portraitSize = Math.round(
    Math.min(104, Math.max(64, pageWidth * 0.21)),
  );
  const portraitFrame = {
    width: portraitSize,
    height: portraitSize,
    borderRadius: portraitSize / 2,
  };

  return (
    <View style={[s.hero, { marginHorizontal: -inset }]}>
      <Image
        source={landscape}
        contentFit="cover"
        contentPosition="right"
        accessible={false}
        style={StyleSheet.absoluteFill}
      />
      <Image
        source={warmWash}
        contentFit="fill"
        accessible={false}
        style={[StyleSheet.absoluteFill, largeText && s.widerWash]}
      />
      <View
        style={[
          s.content,
          largeText && s.widerContent,
          { minHeight: portraitSize + 26, paddingLeft: inset },
        ]}
      >
        <FarmPressable
          accessibilityRole="button"
          accessibilityLabel="Edit demo farmer profile"
          onPress={onEdit}
          style={portraitFrame}
        >
          <Image
            source={portrait}
            contentFit="cover"
            accessible={false}
            style={[portraitFrame, s.portrait]}
          />
          <View style={s.camera}>
            <FarmIcon name="camera" size={15} color="#FFFFFF" />
          </View>
        </FarmPressable>

        <View style={s.identity}>
          <View style={s.nameRow}>
            <Text
              accessibilityRole="header"
              style={[s.name, pageWidth < 355 && s.compactName]}
            >
              {profile.name}
            </Text>
            <View
              accessible
              accessibilityRole="image"
              accessibilityLabel="Demo profile"
              style={s.profileMark}
            >
              <FarmIcon name="check" size={10} color="#FFFFFF" />
            </View>
          </View>
          <View style={s.rolePill}>
            <FarmIcon name="user" size={13} color="#784626" />
            <Text style={s.role}>Farmer</Text>
          </View>
          <View style={s.locationRow}>
            <FarmIcon name="pin" size={15} color="#983E2A" />
            <Text style={s.location}>{profile.location}</Text>
          </View>
          <Text style={s.motto}>“Grow Better, Earn More”</Text>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: "#FFF0DE", overflow: "hidden" },
  content: {
    width: "77%",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingTop: 8,
    paddingBottom: 18,
  },
  widerContent: { width: "86%" },
  widerWash: { width: "122%" },
  portrait: {
    borderWidth: 2,
    borderColor: "#CB692A",
    backgroundColor: "#F7DDC4",
  },
  camera: {
    position: "absolute",
    right: -1,
    bottom: -1,
    width: 29,
    height: 29,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: "#FFF0DE",
    backgroundColor: "#302723",
    alignItems: "center",
    justifyContent: "center",
  },
  identity: { flex: 1, gap: 4, alignItems: "flex-start" },
  nameRow: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 5,
  },
  name: {
    flexShrink: 1,
    color: "#28211E",
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: -0.5,
  },
  compactName: { fontSize: 18 },
  profileMark: {
    width: 15,
    height: 15,
    marginTop: 4,
    borderRadius: 8,
    backgroundColor: "#276B9D",
    alignItems: "center",
    justifyContent: "center",
  },
  rolePill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    gap: 4,
    borderRadius: 12,
    backgroundColor: "#F8D8B8",
  },
  role: { flexShrink: 1, color: "#6F3B22", fontSize: 12, fontWeight: "700" },
  locationRow: { flexDirection: "row", gap: 4, alignItems: "center" },
  location: { flexShrink: 1, color: "#442D24", fontSize: 12, lineHeight: 16 },
  motto: {
    color: "#744222",
    fontSize: 13,
    fontWeight: "600",
    fontStyle: "italic",
  },
});
