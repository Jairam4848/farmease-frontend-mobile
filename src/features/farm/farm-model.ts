export const farmRecordKinds = [
  "land-history",
  "growth",
  "crop-health",
  "fertilizer",
  "pesticide",
  "crop-irrigation",
  "labour",
  "harvest",
  "crop-report",
  "soil",
  "nutrient",
  "rotation",
  "irrigation-system",
  "water-tank",
  "soil-moisture",
  "irrigation-schedule",
  "crop-water",
  "motor",
  "protection-device",
  "animal",
  "night-monitoring",
  "disease",
  "pest",
  "damage",
  "expense",
] as const;

export type FarmRecordKind = (typeof farmRecordKinds)[number];

export type FarmCropInput = {
  parcelId: string;
  name: string;
  variety: string;
  acres: number;
  sowDate: string;
  harvestDate: string;
  irrigationMethod: string;
  seedInfo: string;
};

export type FarmCrop = FarmCropInput & { id: string };

export type FarmRecordInput = {
  kind: FarmRecordKind;
  title: string;
  date: string;
  notes: string;
  parcelId?: string;
  cropId?: string;
  amount?: number;
};

export type FarmRecord = FarmRecordInput & { id: string };

export function isFarmDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}
