import { type Href } from "expo-router";

import { type FarmIconName } from "./components/FarmIcon";
import { farmColors as c } from "./theme";

export const farmRoute = "/(tabs)/farm";
export const marketRoute = "/(tabs)/market";
export const farmDetailsRoute = "/(home)/farm-details";
export const farmActivitiesRoute = "/(home)/activities";
export const farmActivityDetailsRoute = "/(home)/activities/[id]";
export const weatherRoute = "/(home)/weather";
export const buyersRoute = "/(home)/buyers";
export const assistantRoute = "/(home)/assistant";
export const marketPricesRoute = {
  pathname: marketRoute,
  params: { panel: "prices" },
} as const;

export function serviceRoute(service: string): Href {
  return { pathname: "/(tabs)/services", params: { service } };
}

export const featureDetails = {
  rotation: {
    title: "Crop Rotation",
    message:
      "Use your My Farm records to review what grew in each field this season and plan what to plant next.",
    action: "Open crop rotation",
    href: "/(farm)/rotation",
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
    action: "Open irrigation management",
    href: "/(farm)/irrigation",
  },
} as const;

export type FeatureDetail = keyof typeof featureDetails;

export const fieldGuides = [
  {
    id: "field-walk",
    title: "Make a field walk count",
    description: "Build a record you can compare from one visit to the next.",
    steps: [
      "Walk a repeatable route and pause at the same points each visit.",
      "Note the field, crop stage, and any visible changes. Take photos from the same angle if you can.",
      "Write down one follow-up and give it a time so it returns to your task list.",
    ],
    action: "Open My Farm",
    href: farmRoute,
  },
  {
    id: "harvest",
    title: "Get ready to sell a harvest",
    description: "Know what you can offer before you create a produce listing.",
    steps: [
      "Separate produce by grade and record the quantity available in each lot.",
      "Check sample price trends for context and confirm a local asking price.",
      "Record the crop, available quantity, and unit price in your listing.",
    ],
    action: "Open Market",
    href: marketRoute,
  },
  {
    id: "service",
    title: "Prepare a service enquiry",
    description: "Gather the details a provider needs to understand the job.",
    steps: [
      "Write down the location, acreage or load size, and when the job needs to happen.",
      "Include access constraints, equipment needs, or any flexibility in your schedule.",
      "Pick a service and save the details together so you can refer to them later.",
    ],
    action: "Explore farm services",
    href: "/(tabs)/services",
  },
] as const;

export type FieldGuide = (typeof fieldGuides)[number];

type QuickAccessItem = {
  label: string;
  icon: FarmIconName;
  background: string;
  destination: Href | { detail: FeatureDetail | "guide" };
};

export const quickServices = [
  { label: "Labour", icon: "community", tone: c.sage, id: "Labour" },
  { label: "Tractor", icon: "tractor", tone: c.peach, id: "Tractor" },
  { label: "Cold storage", icon: "snow", tone: "#E3ECE0", id: "Storage" },
  { label: "Transport", icon: "truck", tone: "#F3E4C7", id: "Transport" },
] as const;

export const smartAlerts = [
  {
    category: "Wildlife alerts",
    detail: "Wild pig activity near a cotton field",
    icon: "shield",
    background: "#F7E4D1",
    href: "/(home)/crop-protection",
  },
  {
    category: "Crop disease alerts",
    detail: "Leaf spots reported on cotton",
    icon: "leaf",
    background: "#E8ECD9",
    href: "/(home)/crop-health",
  },
] as const;

export const quickAccess: QuickAccessItem[] = [
  {
    label: "Crop Management",
    icon: "sprout",
    background: c.sage,
    destination: "/(farm)/crops",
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
    destination: marketPricesRoute,
  },
  {
    label: "Marketplace",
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
    destination: { detail: "guide" },
  },
  {
    label: "Irrigation Management",
    icon: "drop",
    background: c.sage,
    destination: { detail: "irrigation" },
  },
  {
    label: "Agricultural Jobs",
    icon: "briefcase",
    background: c.peach,
    destination: serviceRoute("Labour"),
  },
  {
    label: "Crop Protection",
    icon: "shield",
    background: c.sage,
    destination: "/(farm)/protection",
  },
  {
    label: "Weather Reports",
    icon: "forecast",
    background: c.sage,
    destination: weatherRoute,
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
