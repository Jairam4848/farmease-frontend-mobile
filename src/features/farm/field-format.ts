import { type LandParcel } from "@/features/onboarding/flow-model";

import { isFarmDate, type FarmCrop } from "./farm-model";

const acresFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});
const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  year: "numeric",
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function formatAcres(acres: number) {
  return `${acresFormatter.format(acres)} ${acres === 1 ? "acre" : "acres"}`;
}

export function formatFieldDate(value: string) {
  return isFarmDate(value)
    ? dateFormatter.format(new Date(`${value}T00:00:00Z`))
    : value;
}

export function parcelCropSummary(
  parcel: LandParcel,
  crops: readonly FarmCrop[],
) {
  const names = [
    ...new Set(
      crops
        .filter((crop) => crop.parcelId === parcel.id)
        .map((crop) => crop.name),
    ),
  ];
  return names.length ? names.join(", ") : parcel.crop;
}
