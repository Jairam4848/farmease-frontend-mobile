import { StyleSheet, Text, View } from "react-native";

import { type LandParcel } from "@/features/onboarding/flow-model";

import { farmColors as c, farmSerif } from "../theme";
import { FarmIcon } from "./FarmIcon";
import { FarmReveal } from "./FarmMotion";

const acresFormat = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

export function RegisteredParcels({ parcels }: { parcels: LandParcel[] }) {
  if (!parcels.length) return null;
  const acres = parcels.reduce((total, parcel) => total + parcel.acres, 0);

  return (
    <FarmReveal style={styles.section}>
      <Text accessibilityRole="header" style={styles.title}>
        Registered parcels
      </Text>
      <Text style={styles.summary}>
        {parcels.length} {parcels.length === 1 ? "parcel" : "parcels"} ·{" "}
        {acresFormat.format(acres)} acres
      </Text>
      <View style={styles.list}>
        {parcels.map((parcel) => (
          <View key={parcel.id} style={styles.row}>
            <View style={styles.icon}>
              <FarmIcon name="sprout" size={20} />
            </View>
            <View style={styles.copy}>
              <Text style={styles.name}>{parcel.name}</Text>
              <Text style={styles.summary}>
                {parcel.crop} · {acresFormat.format(parcel.acres)} acres ·{" "}
                {parcel.tenure}
              </Text>
              <Text style={styles.summary}>{parcel.location}</Text>
            </View>
          </View>
        ))}
      </View>
    </FarmReveal>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8 },
  title: { fontFamily: farmSerif, color: c.ink, fontSize: 26 },
  summary: { color: c.muted, fontSize: 14 },
  list: { gap: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    backgroundColor: c.white,
    borderColor: c.line,
    borderWidth: 1,
  },
  icon: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: c.sage,
  },
  copy: { flex: 1, gap: 3 },
  name: { color: c.ink, fontWeight: "700", fontSize: 16 },
});
