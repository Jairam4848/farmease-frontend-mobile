import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  DashboardModal,
  FarmButton,
} from "@/features/dashboard/components/DashboardUI";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmPressable } from "@/features/dashboard/components/FarmMotion";
import { marketRoute } from "@/features/dashboard/home-content";
import {
  farmColors as c,
  farmSerif,
  formatRupees,
} from "@/features/dashboard/theme";

import {
  DestinationLink,
  HomeDestination,
  homeDetailStyles as common,
} from "../components/HomeDestination";

const requests = [
  {
    id: "maize",
    crop: "Maize",
    buyer: "Warangal grain collection",
    quantity: "6–10 tonnes",
    target: 2200,
    collection: "Buyer pickup from the farm",
    requirements:
      "Share the grade and any moisture reading you have for each available lot.",
    photo: require("../../../../assets/images/home/maize.jpg"),
  },
  {
    id: "onion",
    crop: "Red onion",
    buyer: "Local produce wholesaler",
    quantity: "2–4 tonnes",
    target: 1950,
    collection: "Delivery to a collection point",
    requirements: "Describe the bulb size and how the onions are packed.",
    photo: require("../../../../assets/images/market/red-onions.jpg"),
  },
  {
    id: "cotton",
    crop: "Cotton",
    buyer: "Regional ginning buyer",
    quantity: "3–5 tonnes",
    target: 6700,
    collection: "Collection can be arranged",
    requirements:
      "Record the variety if known and how many bags are available in each lot.",
    photo: require("../../../../assets/images/home/cotton.jpg"),
  },
] as const;

type BuyerRequest = (typeof requests)[number];

export default function BuyersScreen() {
  const [request, setRequest] = useState<BuyerRequest | null>(null);

  return (
    <HomeDestination>
      <View style={common.section}>
        <Text accessibilityRole="header" style={common.title}>
          Buyer requests
        </Text>
        <Text style={common.body}>
          Browse sample requests by crop, quantity and target price.
        </Text>
      </View>

      <View style={s.requests}>
        {requests.map((item) => (
          <FarmPressable
            accessibilityRole="button"
            accessibilityLabel={`${item.crop}, ${item.buyer}, ${item.quantity}`}
            accessibilityHint="Opens the sample request"
            key={item.id}
            onPress={() => setRequest(item)}
            style={s.request}
          >
            <Image
              source={item.photo}
              contentFit="cover"
              accessible={false}
              style={s.photo}
            />
            <View style={s.requestCopy}>
              <Text style={s.crop}>{item.crop}</Text>
              <Text style={common.small}>{item.buyer}</Text>
              <Text style={s.quantity}>{item.quantity} wanted</Text>
            </View>
            <FarmIcon name="chevron" size={16} color={c.forest} />
          </FarmPressable>
        ))}
      </View>

      <DestinationLink
        label="View sample market prices"
        icon="trend"
        href={{ pathname: marketRoute, params: { panel: "prices" } }}
      />

      <DashboardModal
        title={request ? `${request.crop} request` : "Buyer request"}
        visible={request !== null}
        onClose={() => setRequest(null)}
      >
        {request && (
          <>
            <View style={s.quote}>
              <Text style={s.quoteLabel}>Sample target price per quintal</Text>
              <Text style={s.price}>{formatRupees(request.target)}</Text>
            </View>
            <View style={common.panel}>
              <Text style={s.infoTitle}>{request.buyer}</Text>
              <Text style={common.body}>
                {request.quantity} wanted · {request.collection}
              </Text>
              <Text style={common.body}>{request.requirements}</Text>
            </View>
            <Text style={common.small}>
              You can practice listing a lot of your own in the demo Market.
            </Text>
            <FarmButton
              title="Create a demo listing"
              onPress={() => {
                setRequest(null);
                router.navigate({
                  pathname: marketRoute,
                  params: { create: "1", panel: undefined },
                });
              }}
            />
          </>
        )}
      </DashboardModal>
    </HomeDestination>
  );
}

const s = StyleSheet.create({
  requests: { gap: 9 },
  request: {
    minHeight: 93,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 8,
    borderRadius: 15,
    backgroundColor: c.white,
    borderWidth: 1,
    borderColor: c.line,
  },
  photo: {
    width: "23%",
    maxWidth: 92,
    height: 75,
    borderRadius: 9,
    backgroundColor: c.sage,
  },
  requestCopy: { flex: 1, gap: 2 },
  crop: {
    color: c.forest,
    fontFamily: farmSerif,
    fontSize: 22,
    letterSpacing: -0.4,
  },
  quantity: { color: c.forest, fontSize: 13, fontWeight: "700" },
  quote: { borderRadius: 14, padding: 13, gap: 5, backgroundColor: c.sage },
  quoteLabel: { color: c.forest, fontSize: 13, fontWeight: "600" },
  price: {
    color: c.forest,
    fontSize: 29,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  infoTitle: { color: c.ink, fontSize: 16, fontWeight: "700" },
});
