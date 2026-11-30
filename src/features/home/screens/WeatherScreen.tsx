import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { FarmButton } from "@/features/dashboard/components/DashboardUI";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { farmColors as c, farmSerif } from "@/features/dashboard/theme";

import {
  DestinationLink,
  HomeDestination,
  homeDetailStyles as common,
} from "../components/HomeDestination";
import {
  sampleForecast,
  weatherAlerts,
  weatherSample,
} from "../weather-content";

const fieldPhoto = require("../../../../assets/images/farm/field-irrigation.jpg");

export function WeatherScreen() {
  const { fontScale } = useWindowDimensions();
  return (
    <HomeDestination>
      <View style={s.hero}>
        <View style={s.heroRow}>
          <View style={s.heroCopy}>
            <Text accessibilityRole="header" style={s.heroTitle}>
              Sample weather
            </Text>
            <Text style={s.heroMeta}>{weatherSample.location}</Text>
            <Text style={s.temperature}>{weatherSample.temperature}°C</Text>
            <Text style={s.heroConditions}>{weatherSample.conditions}</Text>
          </View>
          {fontScale <= 1.35 && (
            <Image
              source={fieldPhoto}
              contentFit="cover"
              accessible={false}
              style={s.photo}
            />
          )}
        </View>
        <View style={s.metrics}>
          <WeatherMetric
            label="Rain chance"
            value={`${weatherSample.rainfallChance}%`}
          />
          <WeatherMetric
            label="Humidity"
            value={`${weatherSample.humidity}%`}
          />
          <WeatherMetric label="Wind" value={`${weatherSample.wind} km/h`} />
        </View>
      </View>

      <View style={common.section}>
        <Text accessibilityRole="header" style={common.sectionTitle}>
          Three-day outlook
        </Text>
        <Text style={common.small}>
          Illustrative forecast for a sample location.
        </Text>
        <View style={common.panel}>
          {sampleForecast.map((day) => (
            <View style={s.forecastRow} key={day.label}>
              <View style={s.dayIcon}>
                <FarmIcon name={day.icon} color={c.forest} size={20} />
              </View>
              <View style={s.dayLabel}>
                <Text style={s.rowTitle}>{day.label}</Text>
                <Text style={common.small}>{day.conditions}</Text>
              </View>
              <Text
                style={s.range}
                accessibilityLabel={`${day.low} to ${day.high} degrees Celsius`}
              >
                {day.low}° / {day.high}°
              </Text>
            </View>
          ))}
        </View>
      </View>

      <DestinationLink
        label="View weather alerts"
        detail={`${weatherAlerts.length} sample advisories`}
        icon="bell"
        href="/(home)/weather/alerts"
      />
    </HomeDestination>
  );
}

function WeatherMetric({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.metric}>
      <Text style={s.metricValue}>{value}</Text>
      <Text style={s.heroMeta}>{label}</Text>
    </View>
  );
}

export function WeatherAlertsScreen() {
  const { alert } = useLocalSearchParams<{ alert?: string }>();
  const entry = weatherAlerts.find((item) => item.id === alert);

  if (entry) {
    return (
      <HomeDestination>
        <View style={common.section}>
          <View style={s.alertSymbol}>
            <FarmIcon name={entry.icon} size={26} color={c.forest} />
          </View>
          <Text accessibilityRole="header" style={common.title}>
            {entry.title}
          </Text>
          <Text style={common.body}>{entry.window}</Text>
        </View>
        <View style={common.panel}>
          <Text style={common.body}>{entry.summary}</Text>
        </View>
        <View style={common.section}>
          <Text accessibilityRole="header" style={common.sectionTitle}>
            What to review
          </Text>
          <Text style={common.body}>{entry.preparation}</Text>
        </View>
        <FarmButton
          title="View all weather alerts"
          onPress={() => router.setParams({ alert: undefined })}
        />
      </HomeDestination>
    );
  }

  return (
    <HomeDestination>
      <View style={common.section}>
        <Text accessibilityRole="header" style={common.title}>
          Weather alerts
        </Text>
        <Text style={common.body}>
          {alert
            ? "That sample advisory is unavailable. You can open an example below."
            : "Explore sample advisories and the farm work they might affect."}
        </Text>
      </View>
      {weatherAlerts.map((item) => (
        <DestinationLink
          key={item.id}
          label={item.title}
          detail={item.window}
          icon={item.icon}
          href={{
            pathname: "/(home)/weather/alerts",
            params: { alert: item.id },
          }}
        />
      ))}
    </HomeDestination>
  );
}

const s = StyleSheet.create({
  hero: {
    backgroundColor: "#223B40",
    borderRadius: 18,
    borderTopRightRadius: 34,
    overflow: "hidden",
    padding: 13,
    gap: 13,
  },
  heroRow: { flexDirection: "row", alignItems: "stretch", gap: 8 },
  heroCopy: { flex: 1, minWidth: 0, gap: 3 },
  heroTitle: {
    color: c.white,
    fontFamily: farmSerif,
    fontSize: 28,
    letterSpacing: -0.6,
  },
  heroMeta: { color: "#D0E3E0", fontSize: 13, lineHeight: 18 },
  temperature: {
    color: c.white,
    fontSize: 40,
    letterSpacing: -1.2,
    fontVariant: ["tabular-nums"],
  },
  heroConditions: {
    color: c.white,
    fontSize: 14,
    fontWeight: "700",
    flexShrink: 1,
  },
  photo: {
    width: "36%",
    borderRadius: 12,
    borderTopRightRadius: 25,
    backgroundColor: c.sage,
  },
  metrics: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: 12,
    rowGap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderColor: "#627D7B",
  },
  metric: { flexBasis: 70, flexGrow: 1, gap: 3 },
  metricValue: {
    color: c.white,
    fontSize: 17,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  forecastRow: {
    minHeight: 45,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  dayIcon: {
    height: 38,
    width: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.sage,
  },
  dayLabel: { flex: 1, gap: 2 },
  rowTitle: { color: c.ink, fontSize: 15, fontWeight: "700" },
  range: {
    color: c.forest,
    fontSize: 15,
    fontWeight: "700",
    maxWidth: "35%",
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  alertSymbol: {
    width: 49,
    height: 49,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: c.peach,
  },
});
