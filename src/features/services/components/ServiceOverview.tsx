import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import { farmColors as c, farmSerif } from "@/features/dashboard/theme";

import { services, tractorPhoto, type ServiceId } from "../service-content";
import { serviceStyles } from "../service-styles";

export function ServiceHero({
  onPlan,
  onExplore,
}: {
  onPlan: () => void;
  onExplore: () => void;
}) {
  return (
    <View style={s.hero}>
      <View style={s.heroLandscape}>
        <Image
          source={tractorPhoto}
          contentFit="cover"
          contentPosition="right"
          style={StyleSheet.absoluteFill}
          accessible={false}
        />
        <View style={s.location}>
          <FarmIcon name="pin" size={15} color={c.forest} />
          <Text style={s.locationText}>Warangal, Telangana</Text>
        </View>
      </View>
      <View style={s.heroCopy}>
        <Text accessibilityRole="header" style={s.heroTitle}>
          Help for the next job
        </Text>
        <Text style={s.heroDetail}>
          Organize people, equipment and transport around your farm's schedule.
        </Text>
        <View style={s.heroActions}>
          <FarmPressable
            accessibilityRole="button"
            onPress={onPlan}
            style={s.heroAction}
          >
            <FarmIcon name="briefcase" color={c.lime} size={18} />
            <Text style={s.heroActionText}>Plan a job</Text>
          </FarmPressable>
          <FarmPressable
            accessibilityRole="button"
            onPress={onExplore}
            style={s.textAction}
          >
            <Text style={s.textActionLabel}>All services</Text>
            <FarmIcon name="forward" color={c.clay} size={16} />
          </FarmPressable>
        </View>
      </View>
    </View>
  );
}

export function ServiceGrid({
  ids,
  tileWidth,
  onSelect,
}: {
  ids: readonly ServiceId[];
  tileWidth: number;
  onSelect: (service: ServiceId) => void;
}) {
  return (
    <View style={serviceStyles.grid}>
      {services
        .filter((service) => ids.includes(service.id))
        .map((service) => (
          <FarmPressable
            key={service.id}
            accessibilityRole="button"
            accessibilityLabel={service.label}
            accessibilityHint="Opens the service enquiry"
            onPress={() => onSelect(service.id)}
            style={[s.tile, { width: tileWidth }]}
          >
            <View
              style={[
                s.tileArtwork,
                service.image
                  ? s.tilePhotoBacking
                  : { backgroundColor: service.tone },
              ]}
            >
              {service.image ? (
                <Image
                  source={service.image}
                  contentFit="contain"
                  accessible={false}
                  style={s.tileImage}
                />
              ) : (
                <FarmIcon name={service.icon} size={31} color={c.forest} />
              )}
            </View>
            <View style={s.tileCopy}>
              <Text style={s.tileLabel}>{service.label}</Text>
              <FarmIcon name="forward" size={16} color={c.clay} />
            </View>
          </FarmPressable>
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
    <FarmPressable
      accessibilityRole="button"
      accessibilityLabel={`View saved enquiries, ${count} saved`}
      onPress={onView}
      style={s.overview}
    >
      <View style={s.enquiryIcon}>
        <FarmIcon name="briefcase" color={c.clay} size={24} />
      </View>
      <View style={s.overviewCopy}>
        <Text style={s.cardTitle}>Your enquiry log</Text>
        <Text style={s.cardText}>
          {count === 1
            ? "1 saved demo enquiry"
            : `${count} saved demo enquiries`}
        </Text>
      </View>
      <FarmIcon name="forward" color={c.clay} size={19} />
    </FarmPressable>
  );
}

const s = StyleSheet.create({
  hero: {
    overflow: "hidden",
    borderRadius: 21,
    borderBottomLeftRadius: 42,
    backgroundColor: "#EEE1CA",
  },
  heroLandscape: {
    height: 156,
    position: "relative",
    justifyContent: "flex-end",
    alignItems: "flex-start",
    padding: 13,
    backgroundColor: c.ink,
  },
  location: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 10,
    maxWidth: "100%",
    borderRadius: 10,
    backgroundColor: c.white,
  },
  locationText: {
    color: c.ink,
    fontSize: 12,
    fontWeight: "700",
    flexShrink: 1,
  },
  heroCopy: { padding: 19, paddingBottom: 23, gap: 8 },
  heroTitle: {
    color: c.ink,
    fontFamily: farmSerif,
    fontSize: 36,
    letterSpacing: -1,
  },
  heroDetail: { color: c.ink, fontSize: 15, lineHeight: 22 },
  heroActions: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 5,
    columnGap: 15,
    rowGap: 4,
  },
  heroAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    minHeight: 46,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: c.forest,
    maxWidth: "100%",
  },
  heroActionText: {
    color: c.white,
    fontSize: 14,
    fontWeight: "700",
    flexShrink: 1,
  },
  textAction: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    maxWidth: "100%",
  },
  textActionLabel: {
    color: c.clay,
    fontSize: 14,
    fontWeight: "700",
    flexShrink: 1,
  },
  tile: {
    overflow: "hidden",
    backgroundColor: c.white,
    borderColor: c.line,
    borderWidth: 1,
    borderRadius: 16,
  },
  tileArtwork: { height: 92, alignItems: "center", justifyContent: "center" },
  tilePhotoBacking: { backgroundColor: "#FAF3E8" },
  tileImage: { width: "100%", height: "100%" },
  tileCopy: {
    minHeight: 49,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  tileLabel: { color: c.ink, fontSize: 15, fontWeight: "700", flexShrink: 1 },
  overview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    minHeight: 67,
    padding: 13,
    borderRadius: 15,
    backgroundColor: c.peach,
  },
  enquiryIcon: {
    width: 43,
    height: 43,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.white,
  },
  overviewCopy: { flex: 1, gap: 4 },
  cardTitle: { color: c.ink, fontSize: 16, fontWeight: "700" },
  cardText: { color: c.ink, fontSize: 14, lineHeight: 20 },
});
