import { type Href } from "expo-router";

import { type FarmIconName } from "@/features/dashboard/components/FarmIcon";

export const defaultProfile = {
  name: "Ramesh Kumar",
  location: "Warangal, Telangana",
};

export type ProfileIdentity = typeof defaultProfile;
export type ProfileTone = "leaf" | "peach" | "gold" | "blue";

export const panelTitles = {
  settings: "Edit profile",
  activity: "Farm activity",
  orders: "My Orders",
  wallet: "My Wallet",
  reports: "My Reports",
  community: "Community Forum",
  schemes: "Government Schemes",
  support: "Help & Support",
  referral: "Refer & Earn",
  protection: "Crop Protection & Farm Security",
  organic: "Organic Farming",
  finance: "Financial Management",
  about: "About FarmEase",
  logout: "Log out?",
};

export type ProfilePanel = keyof typeof panelTitles;

export type ProfileAction = {
  label: string;
  detail?: string;
  icon: FarmIconName;
  tone: ProfileTone;
} & ({ href: Href } | { panel: ProfilePanel });

export const shortcuts: ProfileAction[] = [
  { label: "My Farm", icon: "leaf", tone: "leaf", href: "/(tabs)/farm" },
  { label: "My Orders", icon: "cart", tone: "peach", panel: "orders" },
  { label: "My Wallet", icon: "wallet", tone: "gold", panel: "wallet" },
  { label: "My Reports", icon: "clipboard", tone: "leaf", panel: "reports" },
  {
    label: "Community Forum",
    icon: "community",
    tone: "peach",
    panel: "community",
  },
  {
    label: "Government Schemes",
    icon: "landmark",
    tone: "gold",
    panel: "schemes",
  },
  { label: "Support", icon: "headset", tone: "peach", panel: "support" },
  { label: "Refer & Earn", icon: "gift", tone: "gold", panel: "referral" },
];

export const profileMenu: ProfileAction[] = [
  {
    label: "Crop Protection & Farm Security",
    detail: "Track signs of crop damage and field issues",
    icon: "shield",
    tone: "leaf",
    panel: "protection",
  },
  {
    label: "Organic Farming",
    detail: "Plan rotations and keep field records",
    icon: "sprout",
    tone: "leaf",
    panel: "organic",
  },
  {
    label: "Financial Management",
    detail: "Organize expenses and harvest income",
    icon: "coins",
    tone: "peach",
    panel: "finance",
  },
  {
    label: "Help & Support",
    detail: "Find help or draft a question for an expert",
    icon: "headset",
    tone: "blue",
    panel: "support",
  },
  {
    label: "About FarmEase",
    detail: "Explore what you can do in this demo",
    icon: "info",
    tone: "leaf",
    panel: "about",
  },
];

export const profileTones: Record<
  ProfileTone,
  { background: string; foreground: string }
> = {
  leaf: { background: "#E4ECD4", foreground: "#345A2D" },
  peach: { background: "#F7E0CD", foreground: "#9B4B25" },
  gold: { background: "#F7E7C7", foreground: "#87521B" },
  blue: { background: "#DFEBEE", foreground: "#305B69" },
};
