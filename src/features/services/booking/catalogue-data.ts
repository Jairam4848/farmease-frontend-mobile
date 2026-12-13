import type { FarmIconName } from "@/features/dashboard/components/FarmIcon";
import type { ServiceId } from "../service-content";

export type CatalogueKind =
  "tractor" | "machinery" | "cold-storage" | "transport" | "warehouses";

type Catalogue = {
  serviceId: ServiceId;
  icon: FarmIconName;
  title: string;
  summary: string;
  unit: string;
  primaryAction: string;
};

export type CatalogueProvider = {
  id: string;
  name: string;
  location: string;
  detail: string;
  rate: number;
  capacity: number;
  closedDay: number;
};

export const catalogues: Record<CatalogueKind, Catalogue> = {
  tractor: {
    serviceId: "Tractor",
    icon: "tractor",
    title: "Tractor rental",
    summary: "Compare tractors by acreage, rate and availability.",
    unit: "acre",
    primaryAction: "Confirm tractor booking",
  },
  machinery: {
    serviceId: "Machinery",
    icon: "services",
    title: "Machinery rental",
    summary: "Compare implements and choose equipment for your field.",
    unit: "day",
    primaryAction: "Book equipment",
  },
  "cold-storage": {
    serviceId: "Storage",
    icon: "snow",
    title: "Cold storage",
    summary: "Compare chilled facilities by location, capacity and charge.",
    unit: "tonne/day",
    primaryAction: "Reserve cold storage",
  },
  transport: {
    serviceId: "Transport",
    icon: "truck",
    title: "Transport",
    summary: "Find a vehicle that fits your load and delivery route.",
    unit: "trip",
    primaryAction: "Confirm transport booking",
  },
  warehouses: {
    serviceId: "Warehouse",
    icon: "storage",
    title: "Warehouses",
    summary: "Check capacity and reserve dry storage by the tonne.",
    unit: "tonne/day",
    primaryAction: "Reserve warehouse space",
  },
};

export const catalogueProviders: Record<
  CatalogueKind,
  readonly CatalogueProvider[]
> = {
  tractor: [
    {
      id: "tractor-kakatiya",
      name: "Kakatiya Tractor Services",
      location: "Warangal",
      detail: "45 hp · Driver included",
      rate: 1150,
      capacity: 12,
      closedDay: 0,
    },
    {
      id: "tractor-godavari",
      name: "Godavari Field Works",
      location: "Hanamkonda",
      detail: "55 hp · Rotary tiller",
      rate: 1380,
      capacity: 20,
      closedDay: 2,
    },
    {
      id: "tractor-greenline",
      name: "Greenline Tractors",
      location: "Karimnagar",
      detail: "50 hp · Driver included",
      rate: 1250,
      capacity: 16,
      closedDay: 1,
    },
  ],
  machinery: [
    {
      id: "machinery-harvest",
      name: "Harvest Mechanics",
      location: "Warangal",
      detail: "Combine harvester · Operator included",
      rate: 6200,
      capacity: 4,
      closedDay: 0,
    },
    {
      id: "machinery-tillage",
      name: "Sri Field Implements",
      location: "Hanamkonda",
      detail: "Rotavator · Farm pickup",
      rate: 1900,
      capacity: 7,
      closedDay: 2,
    },
    {
      id: "machinery-planter",
      name: "Deccan Tool Fleet",
      location: "Karimnagar",
      detail: "Seed drill · Operator available",
      rate: 2400,
      capacity: 5,
      closedDay: 1,
    },
  ],
  "cold-storage": [
    {
      id: "cold-kakatiya",
      name: "Kakatiya Cold Rooms",
      location: "Warangal",
      detail: "2–8°C · Crate storage",
      rate: 240,
      capacity: 24,
      closedDay: 0,
    },
    {
      id: "cold-deccan",
      name: "Deccan Fresh Vault",
      location: "Hanamkonda",
      detail: "8–13°C · Produce bays",
      rate: 180,
      capacity: 40,
      closedDay: 2,
    },
    {
      id: "cold-karim",
      name: "Karimnagar Chill Hub",
      location: "Karimnagar",
      detail: "2–10°C · Pallet storage",
      rate: 260,
      capacity: 18,
      closedDay: 1,
    },
  ],
  transport: [
    {
      id: "transport-mini",
      name: "Warangal Mini Carrier",
      location: "Warangal",
      detail: "Covered mini truck",
      rate: 1800,
      capacity: 1.5,
      closedDay: 0,
    },
    {
      id: "transport-field",
      name: "Fieldline Freight",
      location: "Hanamkonda",
      detail: "Covered light truck",
      rate: 3300,
      capacity: 3,
      closedDay: 2,
    },
    {
      id: "transport-deccan",
      name: "Deccan Farm Carriers",
      location: "Karimnagar",
      detail: "Open long-bed truck",
      rate: 5600,
      capacity: 7,
      closedDay: 1,
    },
  ],
  warehouses: [
    {
      id: "warehouse-deccan",
      name: "Deccan Grain Depot",
      location: "Warangal",
      detail: "Ventilated · Pallet bays",
      rate: 85,
      capacity: 60,
      closedDay: 0,
    },
    {
      id: "warehouse-kakatiya",
      name: "Kakatiya Rural Warehouse",
      location: "Hanamkonda",
      detail: "Dry bags · Loading dock",
      rate: 65,
      capacity: 42,
      closedDay: 2,
    },
    {
      id: "warehouse-karim",
      name: "Karimnagar Dry Store",
      location: "Karimnagar",
      detail: "Dry stock · Covered unloading",
      rate: 90,
      capacity: 80,
      closedDay: 1,
    },
  ],
};

export function isCatalogueKind(value: string): value is CatalogueKind {
  return Object.hasOwn(catalogues, value);
}

export function isStorage(kind: CatalogueKind) {
  return kind === "cold-storage" || kind === "warehouses";
}

export function isProviderOpen(provider: CatalogueProvider, date: string) {
  return new Date(`${date}T12:00:00`).getDay() !== provider.closedDay;
}

export function capacityLabel(kind: CatalogueKind, capacity: number) {
  const unit =
    kind === "tractor" ? "acres" : kind === "machinery" ? "days" : "t";
  return `${capacity} ${unit}`;
}
