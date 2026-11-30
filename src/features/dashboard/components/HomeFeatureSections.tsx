import { Image } from "expo-image";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import {
  assistantRoute,
  buyersRoute,
  marketPrices,
  marketPricesRoute,
  marketRoute,
  quickServices,
  serviceRoute,
  smartAlerts,
} from "../home-content";
import { farmColors as c, farmSerif, formatRupees } from "../theme";
import { FarmIcon } from "./FarmIcon";
import { FarmPressable, FarmReveal } from "./FarmMotion";
import { WorkspaceHeading } from "./FarmWorkspaceUI";

export function HomeAlerts() {
  return (
    <FarmReveal style={s.section} delay={100}>
      <WorkspaceHeading title="Smart alerts" />
      <Text style={s.meta}>Sample incidents</Text>
      {smartAlerts.map((item) => (
        <FarmPressable
          key={item.category}
          accessibilityRole="button"
          onPress={() => router.navigate(item.href)}
          style={[s.alert, { backgroundColor: item.background }]}
        >
          <View style={s.alertIcon}>
            <FarmIcon name={item.icon} size={21} color={c.forest} />
          </View>
          <View style={s.copy}>
            <Text style={s.title}>{item.category}</Text>
            <Text style={s.meta}>{item.detail}</Text>
          </View>
          <FarmIcon name="chevron" size={17} color={c.forest} />
        </FarmPressable>
      ))}
    </FarmReveal>
  );
}

export function HomeQuickServices({
  singleColumn,
  onShortcuts,
}: {
  singleColumn: boolean;
  onShortcuts: () => void;
}) {
  return (
    <FarmReveal style={s.section} delay={125}>
      <WorkspaceHeading
        title="Quick services"
        action="All shortcuts"
        onAction={onShortcuts}
      />
      <View style={s.services}>
        {quickServices.map((service) => (
          <FarmPressable
            key={service.id}
            accessibilityRole="button"
            onPress={() => router.navigate(serviceRoute(service.id))}
            style={[
              s.service,
              { backgroundColor: service.tone },
              singleColumn && s.fullWidth,
            ]}
          >
            <FarmIcon name={service.icon} size={21} color={c.forest} />
            <Text style={s.serviceLabel}>{service.label}</Text>
            <FarmIcon name="arrow" size={14} color={c.forest} />
          </FarmPressable>
        ))}
      </View>
    </FarmReveal>
  );
}

export function HomeMarketOpportunities() {
  return (
    <FarmReveal style={s.section}>
      <WorkspaceHeading title="Market opportunities" />
      <FarmPressable
        accessibilityRole="button"
        onPress={() => router.navigate(buyersRoute)}
        style={s.buyerCard}
      >
        <View style={s.buyerIcon}>
          <FarmIcon name="market" size={21} color={c.forest} />
        </View>
        <View style={s.copy}>
          <Text style={s.title}>Buyer requests</Text>
          <Text style={s.meta}>See sample demand for produce</Text>
        </View>
        <FarmIcon name="arrow" size={17} color={c.forest} />
      </FarmPressable>
      <WorkspaceHeading
        title="Market prices"
        action="View prices"
        onAction={() => router.navigate(marketPricesRoute)}
      />
      <View style={s.priceBoard}>
        {marketPrices.slice(0, 2).map((item, index) => (
          <FarmPressable
            key={item.crop}
            accessibilityRole="button"
            accessibilityHint="Opens sample market prices"
            onPress={() => router.navigate(marketPricesRoute)}
            style={[s.marketRow, index > 0 && s.divider]}
          >
            <Image
              source={item.image}
              contentFit="cover"
              accessible={false}
              style={s.cropPhoto}
            />
            <View style={s.copy}>
              <Text style={s.title}>{item.crop}</Text>
              <Text style={s.meta}>Sample · per tonne</Text>
            </View>
            <View style={s.marketAmount}>
              <Text style={s.marketPrice}>{formatRupees(item.price)}</Text>
              <Text style={s.marketChange}>↑ {item.change}%</Text>
            </View>
          </FarmPressable>
        ))}
      </View>
      <FarmPressable
        accessibilityRole="button"
        style={s.listAction}
        onPress={() =>
          router.navigate({ pathname: marketRoute, params: { create: "1" } })
        }
      >
        <FarmIcon name="plus" size={19} color={c.forest} />
        <Text style={s.listActionLabel}>List your harvest</Text>
        <FarmIcon name="forward" size={17} color={c.forest} />
      </FarmPressable>
    </FarmReveal>
  );
}

export function HomeFarmingAssistant() {
  return (
    <FarmReveal>
      <FarmPressable
        accessibilityRole="button"
        onPress={() => router.navigate(assistantRoute)}
        style={s.assistant}
      >
        <View style={s.assistantIcon}>
          <FarmIcon name="community" size={22} color={c.forest} />
        </View>
        <View style={s.copy}>
          <Text style={s.assistantTitle}>Farming assistant</Text>
          <Text style={s.assistantDescription}>
            Ask a question for offline farm guidance.
          </Text>
        </View>
        <FarmIcon name="arrow" size={18} color={c.lime} />
      </FarmPressable>
    </FarmReveal>
  );
}

const s = StyleSheet.create({
  section: { gap: 9 },
  alert: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 63,
    gap: 10,
    padding: 11,
    borderRadius: 14,
  },
  alertIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.white,
  },
  copy: { flex: 1, gap: 2 },
  title: { color: c.ink, fontSize: 15, fontWeight: "700" },
  meta: { color: c.muted, fontSize: 13, lineHeight: 18 },
  services: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  service: {
    flexDirection: "row",
    flexBasis: "46%",
    flexGrow: 1,
    minHeight: 54,
    alignItems: "center",
    gap: 8,
    borderRadius: 13,
    paddingVertical: 8,
    paddingHorizontal: 11,
  },
  fullWidth: { flexBasis: "100%" },
  serviceLabel: { flex: 1, color: c.ink, fontSize: 14, fontWeight: "700" },
  buyerCard: {
    minHeight: 66,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5E8CE",
    borderRadius: 14,
    padding: 11,
    gap: 10,
  },
  buyerIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF8E8",
  },
  priceBoard: {
    backgroundColor: c.white,
    borderColor: c.line,
    borderWidth: 1,
    borderRadius: 17,
    paddingHorizontal: 11,
  },
  marketRow: {
    minHeight: 66,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 8,
  },
  divider: { borderTopWidth: 1, borderColor: c.line },
  cropPhoto: {
    width: 42,
    height: 42,
    borderRadius: 9,
    backgroundColor: c.sage,
  },
  marketAmount: { alignItems: "flex-end", maxWidth: "42%", gap: 2 },
  marketPrice: {
    color: c.ink,
    fontSize: 15,
    fontWeight: "700",
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  marketChange: { color: c.forest, fontSize: 13, fontWeight: "600" },
  listAction: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 11,
    gap: 8,
    borderRadius: 11,
    backgroundColor: c.sage,
  },
  listActionLabel: {
    flex: 1,
    color: c.forest,
    fontSize: 14,
    fontWeight: "700",
    paddingVertical: 7,
  },
  assistant: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: c.forest,
    borderRadius: 17,
    padding: 15,
  },
  assistantIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.lime,
  },
  assistantTitle: {
    color: c.white,
    fontFamily: farmSerif,
    fontSize: 23,
    letterSpacing: -0.4,
  },
  assistantDescription: { color: "#E3EBD6", fontSize: 13, lineHeight: 18 },
});
