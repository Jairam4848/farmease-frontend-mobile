import { requestForegroundPermissionsAsync } from "expo-location";
import { getLocalDateKey } from "@/features/dashboard/task-schedule";
import {
  farmRecordKinds,
  isFarmDate,
  type FarmCropInput,
  type FarmRecordInput,
} from "@/features/farm/farm-model";
import {
  createContext,
  type ReactNode,
  useContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  type AccountMode,
  DEMO_OTP,
  MAX_OTP_ATTEMPTS,
  type FarmerAccount,
  type LandParcelInput,
  type PersonalInfo,
  type RegistrationContact,
  getRegistrationContactErrors,
  isValidEmail,
  newFarmerAccount,
  normalizeIndianMobile,
} from "./flow-model";
import {
  type FlowSnapshot,
  initialSnapshot,
  loadFlowSnapshot,
  saveFlowSnapshot,
} from "./flow-storage";

type CodeChallenge = {
  phone: string;
  mode: AccountMode;
  expiresAt: number;
  resendAt: number;
  attempts: number;
  registrationContact?: RegistrationContact;
};

type OnboardingFlow = {
  ready: boolean;
  loadError: boolean;
  retryLoad: () => void;
  introSeen: boolean;
  splashComplete: boolean;
  finishSplash: () => void;
  account: FarmerAccount | null;
  challenge: CodeChallenge | null;
  busy: boolean;
  markIntroSeen: () => Promise<void>;
  requestCode: (
    phone: string,
    mode: AccountMode,
    contact?: RegistrationContact,
  ) => void;
  verifyCode: (code: string) => Promise<void>;
  resendCode: () => void;
  cancelCode: () => void;
  savePersonal: (info: PersonalInfo) => Promise<void>;
  saveParcel: (parcel: LandParcelInput, id?: string) => Promise<void>;
  removeParcel: (id: string) => Promise<void>;
  saveFarmCrop: (input: FarmCropInput) => Promise<void>;
  saveFarmRecord: (input: FarmRecordInput) => Promise<void>;
  finishSetup: (requestLocation: boolean) => Promise<void>;
  updateProfile: (name: string, location: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const FlowContext = createContext<OnboardingFlow | null>(null);
const codeLifetime = 5 * 60_000;
const resendDelay = 30_000;

function makeChallenge(
  phone: string,
  mode: AccountMode,
  registrationContact?: RegistrationContact,
): CodeChallenge {
  const now = Date.now();
  return {
    phone,
    mode,
    expiresAt: now + codeLifetime,
    resendAt: now + resendDelay,
    attempts: 0,
    registrationContact,
  };
}

export function OnboardingFlowProvider({ children }: { children: ReactNode }) {
  const snapshotRef = useRef(initialSnapshot);
  const writePending = useRef(false);
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [splashComplete, setSplashComplete] = useState(false);
  const [challenge, setChallenge] = useState<CodeChallenge | null>(null);
  const [busy, setBusy] = useState(false);
  const account = snapshot.activePhone
    ? (snapshot.accounts[snapshot.activePhone] ?? null)
    : null;

  useEffect(() => {
    let mounted = true;
    void loadFlowSnapshot().then(
      (saved) => {
        if (!mounted) return;
        snapshotRef.current = saved;
        setSnapshot(saved);
        setReady(true);
      },
      () => {
        if (mounted) setLoadError(true);
      },
    );
    return () => {
      mounted = false;
    };
  }, [loadAttempt]);

  const finishSplash = useCallback(() => setSplashComplete(true), []);

  async function commit(
    update: (current: FlowSnapshot) => FlowSnapshot | Promise<FlowSnapshot>,
  ) {
    if (!ready || writePending.current)
      throw new Error("Please wait for the current step to finish.");
    writePending.current = true;
    setBusy(true);
    try {
      const next = await update(snapshotRef.current);
      await saveFlowSnapshot(next);
      snapshotRef.current = next;
      setSnapshot(next);
    } finally {
      writePending.current = false;
      setBusy(false);
    }
  }

  function updateAccount(
    update: (current: FarmerAccount) => FarmerAccount | Promise<FarmerAccount>,
  ) {
    return commit(async (current) => {
      const phone = current.activePhone;
      if (!phone || !current.accounts[phone])
        throw new Error("Sign in to continue setup.");
      const next = await update(current.accounts[phone]);
      return { ...current, accounts: { ...current.accounts, [phone]: next } };
    });
  }

  function requestCode(
    input: string,
    mode: AccountMode,
    contact?: RegistrationContact,
  ) {
    if (!ready || writePending.current)
      throw new Error("Please wait a moment and try again.");
    const phone = normalizeIndianMobile(input);
    if (!phone) throw new Error("Enter a valid 10-digit Indian mobile number.");
    const existing = snapshotRef.current.accounts[phone];
    if (mode === "register" && existing)
      throw new Error(
        "This demo account exists on this device. Choose Sign in.",
      );
    if (mode === "login" && !existing)
      throw new Error(
        "There’s no demo account for this number on this device. Choose Create an account.",
      );
    if (mode === "register") {
      if (!contact) throw new Error("Enter your full name.");
      const errors = getRegistrationContactErrors(contact);
      if (errors.name || errors.email)
        throw new Error(errors.name ?? errors.email);
      setChallenge(
        makeChallenge(phone, mode, {
          name: contact.name.trim(),
          email: contact.email.trim(),
        }),
      );
      return;
    }
    setChallenge(makeChallenge(phone, mode));
  }

  async function verifyCode(code: string) {
    if (!challenge) throw new Error("Request a new demo code to continue.");
    if (Date.now() >= challenge.expiresAt)
      throw new Error("This code expired. Request a new one.");
    if (challenge.attempts >= MAX_OTP_ATTEMPTS)
      throw new Error("Too many attempts. Request a new code.");
    if (code.trim() !== DEMO_OTP) {
      setChallenge(
        (current) => current && { ...current, attempts: current.attempts + 1 },
      );
      throw new Error(
        "That code doesn’t match. Check the demo code and try again.",
      );
    }
    const { phone, mode, registrationContact } = challenge;
    await commit((current) => {
      const existing = current.accounts[phone];
      if (mode === "login" && !existing)
        throw new Error("Create a demo account first.");
      if (mode === "register" && existing)
        throw new Error("This demo account already exists. Sign in instead.");
      return {
        ...current,
        introSeen: true,
        activePhone: phone,
        accounts: existing
          ? current.accounts
          : {
              ...current.accounts,
              [phone]: newFarmerAccount(phone, registrationContact),
            },
      };
    });
    setChallenge(null);
  }

  function resendCode() {
    if (!challenge) throw new Error("Enter your mobile number again.");
    if (Date.now() < challenge.resendAt)
      throw new Error("Please wait before requesting another code.");
    setChallenge(
      makeChallenge(
        challenge.phone,
        challenge.mode,
        challenge.registrationContact,
      ),
    );
  }

  function savePersonal(info: PersonalInfo) {
    const personal = {
      name: info.name.trim(),
      email: info.email.trim(),
      language: info.language.trim(),
    };
    if (personal.name.length < 2 || !personal.language)
      throw new Error("Enter your name and choose a preferred language.");
    if (personal.email && !isValidEmail(personal.email))
      throw new Error("Enter a valid email or leave it blank.");
    return updateAccount((current) => ({
      ...current,
      personal,
      registrationContact: undefined,
    }));
  }

  function saveParcel(parcel: LandParcelInput, id?: string) {
    const clean = {
      ...parcel,
      name: parcel.name.trim(),
      crop: parcel.crop.trim(),
      location: parcel.location.trim(),
      ...(parcel.soilType !== undefined
        ? { soilType: parcel.soilType.trim() }
        : {}),
      ...(parcel.irrigationSource !== undefined
        ? { irrigationSource: parcel.irrigationSource.trim() }
        : {}),
    };
    if (
      !clean.name ||
      !clean.crop ||
      !clean.location ||
      !Number.isFinite(clean.acres) ||
      clean.acres <= 0
    ) {
      throw new Error(
        "Enter a parcel name, crop, location, and acreage greater than zero.",
      );
    }
    return updateAccount((current) => {
      if (!current.personal)
        throw new Error("Add your personal information first.");
      if (id && !current.parcels.some((item) => item.id === id))
        throw new Error("This parcel is no longer available.");
      if (
        id &&
        current.farmCrops?.some(
          (crop) => crop.parcelId === id && crop.acres > clean.acres,
        )
      )
        throw new Error(
          "The area cannot be smaller than a crop already registered on this land.",
        );
      const parcelId = id ?? `parcel-${Date.now()}-${current.parcels.length}`;
      const history = current.farmRecords ?? [];
      return {
        ...current,
        parcels: id
          ? current.parcels.map((item) =>
              item.id === id ? { ...item, ...clean, id } : item,
            )
          : [
              ...current.parcels,
              {
                ...clean,
                id: parcelId,
              },
            ],
        farmRecords: [
          ...history,
          {
            id: `land-history-${Date.now()}-${history.length}`,
            kind: "land-history",
            title: id ? "Land details updated" : "Land registered",
            date: getLocalDateKey(),
            notes: `${clean.name} · ${clean.acres} acres · ${clean.crop} · ${clean.location}`,
            parcelId,
          },
        ],
      };
    });
  }

  function removeParcel(id: string) {
    return updateAccount((current) => {
      const parcels = current.parcels.filter((parcel) => parcel.id !== id);
      if (current.complete && !parcels.length)
        throw new Error("Keep at least one registered parcel.");
      if (current.farmCrops?.some((crop) => crop.parcelId === id))
        throw new Error("This parcel has registered crops.");
      return { ...current, parcels };
    });
  }

  function saveFarmCrop(input: FarmCropInput) {
    const crop = {
      ...input,
      name: input.name.trim(),
      variety: input.variety.trim(),
      irrigationMethod: input.irrigationMethod.trim(),
      seedInfo: input.seedInfo.trim(),
    };
    if (!crop.name || !Number.isFinite(crop.acres) || crop.acres <= 0)
      throw new Error("Enter a crop and cultivation area greater than zero.");
    if (
      !isFarmDate(crop.sowDate) ||
      !isFarmDate(crop.harvestDate) ||
      crop.harvestDate < crop.sowDate
    )
      throw new Error("Enter valid sowing and harvest dates in order.");
    return updateAccount((current) => {
      const parcel = current.parcels.find((item) => item.id === crop.parcelId);
      if (!parcel) throw new Error("Select registered land for this crop.");
      if (crop.acres > parcel.acres)
        throw new Error("Cultivation area exceeds the selected land area.");
      const crops = current.farmCrops ?? [];
      const records = current.farmRecords ?? [];
      const id = `crop-${Date.now()}-${crops.length}`;
      return {
        ...current,
        farmCrops: [...crops, { ...crop, id }],
        farmRecords: [
          ...records,
          {
            id: `land-history-${Date.now()}-${records.length}`,
            kind: "land-history",
            title: "Crop registered",
            date: getLocalDateKey(),
            notes: `${crop.name} · ${crop.acres} acres`,
            cropId: id,
            parcelId: crop.parcelId,
          },
        ],
      };
    });
  }

  function saveFarmRecord(input: FarmRecordInput) {
    const record = {
      ...input,
      title: input.title.trim(),
      notes: input.notes.trim(),
    };
    if (
      !farmRecordKinds.includes(record.kind) ||
      !record.title ||
      !isFarmDate(record.date)
    )
      throw new Error("Enter a record title and valid date.");
    if (
      record.amount !== undefined &&
      (!Number.isFinite(record.amount) || record.amount < 0)
    )
      throw new Error("Enter a nonnegative amount.");
    return updateAccount((current) => {
      const crop = current.farmCrops?.find((item) => item.id === record.cropId);
      if (record.cropId && !crop) throw new Error("Select a registered crop.");
      if (crop && record.parcelId && crop.parcelId !== record.parcelId)
        throw new Error("Select the parcel that contains this crop.");
      const parcelId = record.parcelId ?? crop?.parcelId;
      if (parcelId && !current.parcels.some((parcel) => parcel.id === parcelId))
        throw new Error("Select registered land for this record.");
      const records = current.farmRecords ?? [];
      return {
        ...current,
        farmRecords: [
          ...records,
          { ...record, parcelId, id: `record-${Date.now()}-${records.length}` },
        ],
      };
    });
  }

  function finishSetup(requestLocation: boolean) {
    return updateAccount(async (current) => {
      if (!current.personal || !current.parcels.length)
        throw new Error(
          "Add your personal information and at least one parcel first.",
        );
      if (requestLocation) {
        let granted = false;
        try {
          granted = (await requestForegroundPermissionsAsync()).granted;
        } catch {
          throw new Error(
            "Device location is unavailable. You can continue with the locations you entered.",
          );
        }
        if (!granted)
          throw new Error(
            "Location permission wasn’t granted. You can continue with your manual locations.",
          );
      }
      return { ...current, complete: true, locationEnabled: requestLocation };
    });
  }

  function updateProfile(name: string, location: string) {
    return updateAccount((current) => {
      if (!current.personal)
        throw new Error("Finish setting up your profile first.");
      return {
        ...current,
        personal: { ...current.personal, name },
        profileLocation: location,
      };
    });
  }

  async function signOut() {
    await commit((current) => ({ ...current, activePhone: null }));
    setChallenge(null);
  }

  return (
    <FlowContext
      value={{
        ready,
        loadError,
        retryLoad: () => {
          setLoadError(false);
          setLoadAttempt((current) => current + 1);
        },
        introSeen: snapshot.introSeen,
        splashComplete,
        finishSplash,
        account,
        challenge,
        busy,
        markIntroSeen: () =>
          commit((current) => ({ ...current, introSeen: true })),
        requestCode,
        verifyCode,
        resendCode,
        cancelCode: () => setChallenge(null),
        savePersonal,
        saveParcel,
        removeParcel,
        saveFarmCrop,
        saveFarmRecord,
        finishSetup,
        updateProfile,
        signOut,
      }}
    >
      {children}
    </FlowContext>
  );
}

export function useOnboardingFlow() {
  const value = useContext(FlowContext);
  if (!value) throw new Error("The onboarding provider is required.");
  return value;
}
