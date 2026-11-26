import { type Href } from "expo-router";

import { type FarmIconName } from "./components/FarmIcon";
import { farmColors as c } from "./theme";

export const farmRoute = "/(tabs)/farm";
export const marketRoute = "/(tabs)/market";

export function serviceRoute(service: string): Href {
  return { pathname: "/(tabs)/services", params: { service } };
}

export const featureDetails = {
  rotation: {
    title: "Crop Rotation",
    message:
      "Use your My Farm records to review what grew in each field this season and plan what to plant next.",
    action: "Review my crops",
    href: farmRoute,
  },
  community: {
    title: "Community Forum",
    message:
      "The community forum is unavailable in this demo. You can save a question as an Expert support enquiry.",
    action: "Explore Expert support",
    href: serviceRoute("Expert support"),
  },
  irrigation: {
    title: "Irrigation Management",
    message:
      "Review field activities and record your soil moisture check in My Farm.",
    action: "View farm activities",
    href: farmRoute,
  },
  weather: {
    title: "Weather Reports",
    message:
      "This sample forecast illustrates how local conditions could appear for Warangal, Telangana. A live forecast is unavailable.",
  },
} as const;

export type FeatureDetail = keyof typeof featureDetails;

type QuickAccessItem = {
  label: string;
  shortcutLabel?: string;
  icon: FarmIconName;
  background: string;
  destination: Href | { detail: FeatureDetail | "market" };
};

export const quickAccess: QuickAccessItem[] = [
  {
    label: "Crop Management",
    icon: "sprout",
    background: c.sage,
    destination: farmRoute,
  },
  {
    label: "Crop Rotation",
    icon: "rotation",
    background: c.peach,
    destination: { detail: "rotation" },
  },
  {
    label: "Cold Storage",
    icon: "snow",
    background: c.sage,
    destination: serviceRoute("Storage"),
  },
  {
    label: "Market Price",
    icon: "trend",
    background: c.sage,
    destination: { detail: "market" },
  },
  {
    label: "Marketplace",
    shortcutLabel: "Market",
    icon: "cart",
    background: c.peach,
    destination: marketRoute,
  },
  {
    label: "Community Forum",
    icon: "community",
    background: c.sage,
    destination: { detail: "community" },
  },
  {
    label: "Agricultural Tips",
    icon: "sun",
    background: c.peach,
    destination: serviceRoute("Expert support"),
  },
  {
    label: "Irrigation Management",
    shortcutLabel: "Irrigation",
    icon: "drop",
    background: c.sage,
    destination: { detail: "irrigation" },
  },
  {
    label: "Agricultural Jobs",
    shortcutLabel: "Farm jobs",
    icon: "briefcase",
    background: c.peach,
    destination: serviceRoute("Labour"),
  },
  {
    label: "Crop Protection",
    shortcutLabel: "Crop care",
    icon: "shield",
    background: c.sage,
    destination: serviceRoute("Expert support"),
  },
  {
    label: "Weather Reports",
    icon: "forecast",
    background: c.sage,
    destination: { detail: "weather" },
  },
];

export const marketPrices = [
  {
    crop: "Maize",
    price: 18500,
    change: 2.5,
    image: require("../../../assets/images/home/maize.jpg"),
  },
  {
    crop: "Cotton",
    price: 62000,
    change: 1.8,
    image: require("../../../assets/images/home/cotton.jpg"),
  },
  {
    crop: "Wheat",
    price: 21000,
    change: 1.2,
    image: require("../../../assets/images/home/wheat.jpg"),
  },
  {
    crop: "Chillies",
    price: 72000,
    change: 3.1,
    image: require("../../../assets/images/home/chillies.jpg"),
  },
];
