import { type FarmIconName } from "@/features/dashboard/components/FarmIcon";

export const weatherSample = {
  location: "Warangal, Telangana",
  conditions: "Mostly sunny",
  temperature: 28,
  rainfallChance: 35,
  humidity: 59,
  wind: 12,
} as const;

export const sampleForecast: readonly {
  label: string;
  icon: FarmIconName;
  conditions: string;
  low: number;
  high: number;
}[] = [
  {
    label: "Today",
    icon: "forecast",
    conditions: "Mostly sunny",
    low: 24,
    high: 32,
  },
  {
    label: "Tomorrow",
    icon: "drop",
    conditions: "Scattered showers",
    low: 23,
    high: 30,
  },
  { label: "Day 3", icon: "sun", conditions: "Sunny", low: 25, high: 33 },
];

export const weatherAlerts = [
  {
    id: "rain-window",
    title: "Chance of afternoon rain",
    window: "Sample window · 2–5 PM",
    icon: "drop",
    summary:
      "An example of how a short rain window could appear in your farm report.",
    preparation:
      "If your local forecast shows rain, review when you plan to irrigate or move uncovered harvest lots.",
  },
  {
    id: "wind-watch",
    title: "Gusty conditions",
    window: "Sample window · Tomorrow morning",
    icon: "forecast",
    summary:
      "An example of a wind advisory for early work in exposed parts of a farm.",
    preparation:
      "Check local conditions before working in exposed fields or setting up lightweight covers.",
  },
] as const;
