import { StyleSheet, Text, View } from "react-native";

import {
  FarmIcon,
  type FarmIconName,
} from "@/features/dashboard/components/FarmIcon";

export type ProfileMetric = {
  label: string;
  value: string;
  icon: FarmIconName;
  iconColor: string;
  accessibilityLabel?: string;
};

export function ProfileMetrics({
  metrics,
  twoColumns,
}: {
  metrics: ProfileMetric[];
  twoColumns: boolean;
}) {
  return (
    <View style={s.metrics}>
      {metrics.map((metric, index) => (
        <View
          key={metric.label}
          accessible
          accessibilityLabel={
            metric.accessibilityLabel ?? `${metric.label}, ${metric.value}`
          }
          style={[s.metric, twoColumns ? s.half : s.quarter]}
        >
          {(twoColumns ? index % 2 > 0 : index > 0) && (
            <View pointerEvents="none" style={s.columnRule} />
          )}
          {twoColumns && index >= 2 && (
            <View pointerEvents="none" style={s.rowRule} />
          )}
          <FarmIcon name={metric.icon} color={metric.iconColor} size={19} />
          <Text style={s.value}>{metric.value}</Text>
          <Text style={s.label}>{metric.label}</Text>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  metrics: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: -11,
    backgroundColor: "#FFF8EA",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#E8D8C4",
    borderRadius: 10,
    overflow: "hidden",
  },
  metric: {
    alignItems: "center",
    paddingVertical: 9,
    paddingHorizontal: 3,
    gap: 2,
  },
  half: { width: "50%" },
  quarter: { width: "25%" },
  columnRule: {
    position: "absolute",
    left: 0,
    top: 10,
    bottom: 10,
    width: StyleSheet.hairlineWidth,
    backgroundColor: "#DDCCB9",
  },
  rowRule: {
    position: "absolute",
    left: 10,
    right: 10,
    top: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#DDCCB9",
  },
  value: {
    color: "#29231F",
    fontSize: 15,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  label: {
    color: "#46372C",
    fontSize: 12,
    lineHeight: 15,
    fontWeight: "600",
    textAlign: "center",
  },
});
