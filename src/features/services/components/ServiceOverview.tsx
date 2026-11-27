import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { workspaceStyles } from "@/features/dashboard/components/FarmWorkspaceUI";
import { farmColors as c } from "@/features/dashboard/theme";

import {
  featuredServices,
  tractorPhoto,
  type ServiceId,
} from "../service-content";
import { serviceStyles } from "../service-styles";

const fieldFade = {
  uri: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="100"><defs><linearGradient id="fade"><stop stop-color="${c.white}" stop-opacity=".99"/><stop offset=".72" stop-color="${c.white}" stop-opacity=".94"/><stop offset="1" stop-color="${c.white}" stop-opacity="0"/></linearGradient></defs><rect width="200" height="100" fill="url(#fade)"/></svg>`,
  )}`,
};

export function ServiceContext() {
  return (
    <View style={s.context}>
      <View style={s.contextChip}>
        <FarmIcon name="pin" size={16} color={c.clay} />
        <Text style={s.contextText}>Warangal, Telangana</Text>
      </View>
      <View style={s.contextChip}>
        <FarmIcon name="forecast" size={17} color={c.forest} />
        <Text style={s.contextText}>28°C · Sample forecast</Text>
      </View>
    </View>
  );
}

export function ServiceHero({
  stacked,
  onExplore,
}: {
  stacked: boolean;
  onExplore: () => void;
}) {
  return (
    <View style={s.hero}>
      <Image
        source={tractorPhoto}
        style={stacked ? s.stackedPhoto : StyleSheet.absoluteFill}
        contentFit="cover"
        contentPosition="right"
        accessible={false}
      />
      {!stacked && (
        <Image
          source={fieldFade}
          style={s.heroFade}
          contentFit="fill"
          accessible={false}
        />
      )}
      <View style={[s.heroCopy, stacked && s.stackedCopy]}>
        <Text accessibilityRole="header" style={s.heroTitle}>
          Get help on the farm
        </Text>
        <Text style={s.heroDetail}>
          Plan labour, equipment and storage for your next job.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={onExplore}
          style={({ pressed }) => [
            s.heroAction,
            pressed && workspaceStyles.pressed,
          ]}
        >
          <Text style={s.heroActionText}>Explore services</Text>
          <FarmIcon name="forward" color={c.white} size={15} />
        </Pressable>
      </View>
    </View>
  );
}

export function ServiceGrid({
  tileWidth,
  onSelect,
}: {
  tileWidth: number;
  onSelect: (service: ServiceId) => void;
}) {
  return (
    <View style={serviceStyles.grid}>
      {featuredServices.map((service) => (
        <Pressable
          key={service.id}
          accessibilityRole="button"
          accessibilityLabel={service.label}
          onPress={() => onSelect(service.id)}
          style={({ pressed }) => [
            s.tile,
            { width: tileWidth, backgroundColor: service.tone },
            pressed && workspaceStyles.pressed,
          ]}
        >
          {service.image ? (
            <Image
              source={service.image}
              style={s.tileImage}
              contentFit="contain"
              accessible={false}
            />
          ) : (
            <View style={s.tileIcon}>
              <FarmIcon name={service.icon} size={26} color={c.forest} />
            </View>
          )}
          <Text style={s.tileLabel}>{service.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function EnquiryOverview({
  count,
  onView,
}: {
  count: number;
  onView: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View saved enquiries, ${count} saved`}
      onPress={onView}
      style={({ pressed }) => [s.overview, pressed && workspaceStyles.pressed]}
    >
      <View style={s.enquiryIcon}>
        <FarmIcon name="briefcase" color={c.clay} size={21} />
      </View>
      <View style={s.flexCopy}>
        <Text style={s.cardTitle}>Saved enquiries</Text>
        <Text style={s.cardText}>
          {count === 1
            ? "1 enquiry saved in this demo"
            : `${count} enquiries saved in this demo`}
        </Text>
      </View>
      <FarmIcon name="chevron" color={c.clay} size={17} />
    </Pressable>
  );
}

export function TractorFeature({
  stacked,
  onView,
}: {
  stacked: boolean;
  onView: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="View tractor rental service"
      onPress={onView}
      style={({ pressed }) => [
        s.tractorCard,
        stacked && s.stackedTractorCard,
        pressed && workspaceStyles.pressed,
      ]}
    >
      <Image
        source={tractorPhoto}
        style={stacked ? s.stackedTractorPhoto : s.tractorThumbnail}
        contentFit="cover"
        contentPosition="right"
        accessible={false}
      />
      <View style={s.flexCopy}>
        <Text style={s.cardTitle}>Tractor rental</Text>
        <Text style={s.cardText}>
          Plan tilling, ploughing or land preparation.
        </Text>
        <Text style={s.cardAction}>View service</Text>
      </View>
      {!stacked && <FarmIcon name="chevron" color={c.forest} size={17} />}
    </Pressable>
  );
}

export function ExpertSupportCard({ onView }: { onView: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Get expert support"
      onPress={onView}
      style={({ pressed }) => [
        s.expertCard,
        pressed && workspaceStyles.pressed,
      ]}
    >
      <View style={s.expertIcon}>
        <FarmIcon name="sprout" size={23} color={c.forest} />
      </View>
      <View style={s.flexCopy}>
        <Text style={s.cardTitle}>Expert support</Text>
        <Text style={s.cardText}>Prepare your crop or field questions.</Text>
      </View>
      <FarmIcon name="forward" size={17} color={c.forest} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  context: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 6,
  },
  contextChip: {
    minHeight: 35,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    backgroundColor: c.white,
    borderColor: c.line,
    borderWidth: 1,
    borderRadius: 14,
    maxWidth: "100%",
  },
  contextText: { color: c.ink, fontSize: 11, fontWeight: "600", flexShrink: 1 },
  hero: {
    position: "relative",
    minHeight: 155,
    overflow: "hidden",
    borderRadius: 17,
    backgroundColor: c.white,
  },
  heroFade: { position: "absolute", left: 0, top: 0, bottom: 0, width: "78%" },
  heroCopy: {
    width: "61%",
    padding: 13,
    alignItems: "flex-start",
    justifyContent: "center",
    gap: 4,
    flexGrow: 1,
  },
  stackedPhoto: { width: "100%", height: 114 },
  stackedCopy: { width: "100%" },
  heroTitle: {
    color: c.forest,
    fontSize: 23,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  heroDetail: { color: c.ink, fontSize: 12, lineHeight: 17 },
  heroAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginTop: 3,
    borderRadius: 12,
    backgroundColor: c.clay,
  },
  heroActionText: {
    color: c.white,
    fontSize: 12,
    fontWeight: "700",
    flexShrink: 1,
  },
  tile: {
    minHeight: 79,
    justifyContent: "flex-start",
    alignItems: "center",
    padding: 4,
    paddingBottom: 7,
    gap: 4,
    borderColor: c.line,
    borderWidth: 1,
    borderRadius: 13,
  },
  tileImage: { height: 46, width: "100%", borderRadius: 8 },
  tileIcon: { height: 46, justifyContent: "center", alignItems: "center" },
  tileLabel: {
    color: c.ink,
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
  },
  overview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    minHeight: 65,
    padding: 10,
    borderRadius: 15,
    backgroundColor: c.peach,
  },
  enquiryIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.white,
  },
  flexCopy: { flex: 1, gap: 3 },
  cardTitle: { color: c.forest, fontSize: 14, fontWeight: "700" },
  cardText: { color: c.ink, fontSize: 11, lineHeight: 16 },
  cardAction: {
    color: c.forest,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 2,
  },
  tractorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    minHeight: 78,
    padding: 7,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
  },
  stackedTractorCard: { flexDirection: "column", alignItems: "stretch" },
  tractorThumbnail: {
    width: 84,
    height: 64,
    borderRadius: 9,
    backgroundColor: c.sage,
  },
  stackedTractorPhoto: {
    width: "100%",
    height: 108,
    borderRadius: 9,
    backgroundColor: c.sage,
  },
  expertCard: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 64,
    padding: 10,
    gap: 9,
    borderRadius: 15,
    backgroundColor: c.sage,
  },
  expertIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.lime,
  },
});
