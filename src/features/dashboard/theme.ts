import { Platform } from "react-native";

export const farmColors = {
  paper: "#F7F5EB",
  white: "#FFFCF4",
  forest: "#203C2D",
  ink: "#253326",
  muted: "#586655",
  line: "#DEDFCD",
  lime: "#DDEBA2",
  sage: "#E7EBD8",
  clay: "#9B482D",
  peach: "#F1DBCA",
  gold: "#E7B455",
  error: "#A23230",
};

export const farmSerif = Platform.select({
  ios: "Georgia",
  android: "serif",
  default: "Georgia, serif",
});

export const formatRupees = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export function positiveNumber(value: string): number | null {
  if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}
