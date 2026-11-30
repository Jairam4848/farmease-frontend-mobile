import { type FarmCrop, type FarmRecord } from "@/features/farm/farm-model";

export const DEMO_OTP = "246810";
export const MAX_OTP_ATTEMPTS = 5;

export type PersonalInfo = {
  name: string;
  email: string;
  language: string;
};

export type RegistrationContact = Pick<PersonalInfo, "name" | "email">;

export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function getRegistrationContactErrors({
  name,
  email,
}: RegistrationContact) {
  return {
    name: name.trim().length < 2 ? "Enter your full name." : undefined,
    email:
      email.trim() && !isValidEmail(email.trim())
        ? "Enter a valid email address."
        : undefined,
  };
}

export type LandParcelInput = {
  name: string;
  crop: string;
  acres: number;
  location: string;
  tenure: "Owned" | "Leased" | "Shared";
  soilType?: string;
  irrigationSource?: string;
};

export type LandParcel = LandParcelInput & { id: string };

export type FarmerAccount = {
  phone: string;
  personal: PersonalInfo | null;
  parcels: LandParcel[];
  farmCrops?: FarmCrop[];
  farmRecords?: FarmRecord[];
  complete: boolean;
  locationEnabled: boolean;
  profileLocation?: string;
  registrationContact?: RegistrationContact;
};

export type AccountMode = "login" | "register";

export function normalizeIndianMobile(value: string) {
  const digits = value.trim().replace(/[\s()-]/g, "");
  return /^(?:\+91|91|0)?[6-9]\d{9}$/.test(digits)
    ? `+91${digits.slice(-10)}`
    : null;
}

export function newFarmerAccount(
  phone: string,
  registrationContact?: RegistrationContact,
): FarmerAccount {
  return {
    phone,
    personal: null,
    registrationContact,
    parcels: [],
    complete: false,
    locationEnabled: false,
  };
}
