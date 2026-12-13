import type { FarmIconName } from "@/features/dashboard/components/FarmIcon";

export const buyerSamples = [
  {
    id: "warangal-grain",
    channel: "wholesale",
    name: "Warangal Grain Collective",
    crop: "Maize",
    area: "Warangal",
    quantity: 200,
    unitPrice: 22_000,
    delivery: "Buyer pickup",
    terms:
      "Whole maize in dry, labelled bags. Share the grade and estimated availability with your offer.",
    review: "Business registration and pickup address shown in sample record.",
    photo: require("../../../../assets/images/home/maize.jpg"),
  },
  {
    id: "karimnagar-feed",
    channel: "wholesale",
    name: "Karimnagar Feed Buyers",
    crop: "Maize",
    area: "Karimnagar",
    quantity: 200,
    unitPrice: 21_500,
    delivery: "Collection point delivery",
    terms:
      "Include the lot grade and bag size. Delivery can be split across two collection dates.",
    review:
      "Collection address shown in sample record. Business review pending.",
    photo: require("../../../../assets/images/home/maize.jpg"),
  },
  {
    id: "regional-onions",
    channel: "wholesale",
    name: "Deccan Produce Buyers",
    crop: "Red onion",
    area: "Hyderabad",
    quantity: 15,
    unitPrice: 19_500,
    delivery: "Buyer pickup",
    terms: "Medium whole bulbs in ventilated mesh bags.",
    review: "Sample business registration and pickup address recorded.",
    photo: require("../../../../assets/images/market/red-onions.jpg"),
  },
  {
    id: "lakeview-community",
    channel: "apartments",
    name: "Lakeview Residents Group",
    crop: "Tomatoes",
    area: "Kondapur",
    quantity: 0.25,
    unitPrice: 26_000,
    delivery: "Community pickup point",
    terms:
      "Pack ripe tomatoes in small, labelled crates for the weekend collection.",
    review: "Sample community organiser and delivery address recorded.",
    photo: require("../../../../assets/images/market/tomatoes.jpg"),
  },
  {
    id: "garden-kitchens",
    channel: "hospitality",
    name: "Garden Table Kitchens",
    crop: "Red onion",
    area: "Secunderabad",
    quantity: 0.8,
    unitPrice: 24_000,
    delivery: "Scheduled kitchen delivery",
    terms: "Keep bulbs sorted by size and confirm a morning delivery slot.",
    review: "Kitchen contact shown in sample record. Business review pending.",
    photo: require("../../../../assets/images/market/red-onions.jpg"),
  },
  {
    id: "orchard-grocers",
    channel: "supermarkets",
    name: "Orchard Fresh Grocers",
    crop: "Tomatoes",
    area: "Hyderabad",
    quantity: 3,
    unitPrice: 28_000,
    delivery: "Store distribution centre",
    terms:
      "Uniform size and labelled stackable crates. Include the harvest date with each lot.",
    review: "Sample distribution address and business registration recorded.",
    photo: require("../../../../assets/images/market/tomatoes.jpg"),
  },
] as const;

export type TradeBuyerRecord = (typeof buyerSamples)[number];

export const buyerChannels: Record<
  TradeBuyerRecord["channel"],
  { label: string; icon: FarmIconName }
> = {
  wholesale: { label: "Wholesale buyers", icon: "storage" },
  apartments: { label: "Apartment community", icon: "community" },
  hospitality: { label: "Restaurant and hotel", icon: "briefcase" },
  supermarkets: { label: "Supermarket", icon: "market" },
};
