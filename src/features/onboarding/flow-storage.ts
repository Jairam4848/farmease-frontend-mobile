import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

import {
  farmRecordKinds,
  isFarmDate,
  type FarmCrop,
  type FarmRecord,
} from "@/features/farm/farm-model";

import { type FarmerAccount } from "./flow-model";

const storageKey = "farmease.device-demo.v1";

export type FlowSnapshot = {
  introSeen: boolean;
  activePhone: string | null;
  accounts: Record<string, FarmerAccount>;
};

export const initialSnapshot: FlowSnapshot = {
  introSeen: false,
  activePhone: null,
  accounts: {},
};

function isFarmCrop(value: unknown): value is FarmCrop {
  if (!value || typeof value !== "object") return false;
  const crop = value as FarmCrop;
  return (
    typeof crop.id === "string" &&
    typeof crop.parcelId === "string" &&
    typeof crop.name === "string" &&
    typeof crop.variety === "string" &&
    typeof crop.irrigationMethod === "string" &&
    typeof crop.seedInfo === "string" &&
    Number.isFinite(crop.acres) &&
    crop.acres > 0 &&
    isFarmDate(crop.sowDate) &&
    isFarmDate(crop.harvestDate) &&
    crop.sowDate <= crop.harvestDate
  );
}

function isFarmRecord(value: unknown): value is FarmRecord {
  if (!value || typeof value !== "object") return false;
  const record = value as FarmRecord;
  return (
    typeof record.id === "string" &&
    farmRecordKinds.includes(record.kind) &&
    typeof record.title === "string" &&
    typeof record.notes === "string" &&
    isFarmDate(record.date) &&
    (record.parcelId === undefined || typeof record.parcelId === "string") &&
    (record.cropId === undefined || typeof record.cropId === "string") &&
    (record.amount === undefined ||
      (Number.isFinite(record.amount) && record.amount >= 0))
  );
}

function isAccount(value: unknown): value is FarmerAccount {
  if (!value || typeof value !== "object") return false;
  const account = value as Partial<FarmerAccount>;
  return (
    typeof account.phone === "string" &&
    typeof account.complete === "boolean" &&
    Array.isArray(account.parcels) &&
    account.parcels.every(
      (parcel) =>
        parcel &&
        typeof parcel.id === "string" &&
        typeof parcel.name === "string" &&
        typeof parcel.crop === "string" &&
        typeof parcel.location === "string" &&
        Number.isFinite(parcel.acres) &&
        parcel.acres > 0 &&
        ["Owned", "Leased", "Shared"].includes(parcel.tenure),
    ) &&
    (account.personal === null ||
      Boolean(
        account.personal &&
        typeof account.personal.name === "string" &&
        typeof account.personal.email === "string" &&
        typeof account.personal.language === "string",
      ))
  );
}

export async function loadFlowSnapshot(): Promise<FlowSnapshot> {
  if (Platform.OS === "web" && typeof window === "undefined")
    return initialSnapshot;
  const raw = await AsyncStorage.getItem(storageKey);
  if (!raw) return initialSnapshot;
  try {
    const data = JSON.parse(raw) as Partial<FlowSnapshot> | null;
    if (!data || !data.accounts || typeof data.accounts !== "object") {
      return initialSnapshot;
    }
    const accounts = Object.fromEntries(
      Object.entries(data.accounts).flatMap(([phone, account]) =>
        isAccount(account) && phone === account.phone
          ? [
              [
                phone,
                {
                  ...account,
                  complete:
                    account.complete &&
                    Boolean(account.personal) &&
                    account.parcels.length > 0,
                  locationEnabled: account.locationEnabled === true,
                  farmCrops: Array.isArray(account.farmCrops)
                    ? account.farmCrops.filter(isFarmCrop)
                    : [],
                  farmRecords: Array.isArray(account.farmRecords)
                    ? account.farmRecords.filter(isFarmRecord)
                    : [],
                },
              ],
            ]
          : [],
      ),
    );
    return {
      introSeen: data.introSeen === true,
      activePhone:
        typeof data.activePhone === "string" ? data.activePhone : null,
      accounts,
    };
  } catch {
    return initialSnapshot;
  }
}

export async function saveFlowSnapshot(snapshot: FlowSnapshot) {
  try {
    await AsyncStorage.setItem(storageKey, JSON.stringify(snapshot));
  } catch {
    throw new Error(
      "We couldn’t save to this device. Check your storage settings and try again.",
    );
  }
}
