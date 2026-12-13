import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { catalogueProviders } from "./catalogue-data";
import {
  type BookingDraft,
  type BookingStatus,
  buildBooking,
  hasStorageCapacity,
  isRating,
  matchesBooking,
  readBookings,
  reviseBooking,
  type ServiceBooking,
} from "./booking-model";

export type {
  BookingDraft,
  BookingKind,
  BookingStatus,
  ServiceBooking,
} from "./booking-model";

type BookingState = {
  ready: boolean;
  storageError: string | null;
  bookings: ServiceBooking[];
  createBooking: (draft: BookingDraft) => ServiceBooking;
  setBookingStatus: (id: string, status: BookingStatus) => boolean;
  rateBooking: (id: string, rating: number) => boolean;
  recordPayment: (id: string) => boolean;
};

const BookingContext = createContext<BookingState | null>(null);
const pendingWrites = new Map<string, Promise<void>>();

function persistBookings(key: string, bookings: ServiceBooking[]) {
  const previous = pendingWrites.get(key);
  const write = (previous ?? Promise.resolve())
    .catch(() => undefined)
    .then(() => AsyncStorage.setItem(key, JSON.stringify(bookings)));
  pendingWrites.set(key, write);

  function release() {
    if (pendingWrites.get(key) === write) pendingWrites.delete(key);
  }

  void write.then(release, release);
  return write;
}

export function ServiceBookingProvider({
  accountKey,
  children,
}: {
  accountKey?: string;
  children: ReactNode;
}) {
  const storageKey =
    "farmease.services.bookings.v1:" + encodeURIComponent(accountKey ?? "demo");
  return (
    <BookingWorkspace key={storageKey} storageKey={storageKey}>
      {children}
    </BookingWorkspace>
  );
}

function BookingWorkspace({
  storageKey,
  children,
}: {
  storageKey: string;
  children: ReactNode;
}) {
  const [bookings, setBookings] = useState<ServiceBooking[]>([]);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const snapshot = useRef<ServiceBooking[]>([]);
  const loaded = useRef(false);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    let active = true;

    async function load() {
      try {
        await pendingWrites.get(storageKey)?.catch(() => undefined);
        const stored = readBookings(await AsyncStorage.getItem(storageKey));
        if (!active) return;
        snapshot.current = stored;
        loaded.current = true;
        setBookings(stored);
        setReady(true);
      } catch {
        if (active)
          setStorageError("Saved service bookings could not be opened.");
      }
    }

    void load();
    return () => {
      active = false;
      mounted.current = false;
      loaded.current = false;
    };
  }, [storageKey]);

  function commit(next: ServiceBooking[]) {
    snapshot.current = next;
    setBookings(next);
    void persistBookings(storageKey, next).then(
      () => {
        if (mounted.current && snapshot.current === next) setStorageError(null);
      },
      () => {
        if (mounted.current && snapshot.current === next)
          setStorageError("Booking changes could not be saved to this device.");
      },
    );
  }

  function createBooking(draft: BookingDraft) {
    if (!loaded.current) throw new Error("Wait for your bookings to load.");
    const at = Date.now();
    const id = `service-${at}-${Math.random().toString(36).slice(2, 11)}`;
    const booking = buildBooking(draft, id, at);
    const existing = snapshot.current.find((record) =>
      matchesBooking(record, booking),
    );
    if (existing) return existing;
    if (booking.kind === "cold-storage" || booking.kind === "warehouses") {
      const facility = catalogueProviders[booking.kind].find(
        ({ name }) => name === booking.provider,
      );
      if (
        !facility ||
        !hasStorageCapacity(booking, snapshot.current, facility.capacity)
      ) {
        throw new Error(
          "The facility has insufficient capacity for those dates.",
        );
      }
    }
    commit([booking, ...snapshot.current]);
    return booking;
  }

  function update(
    id: string,
    change: (record: ServiceBooking) => ServiceBooking | undefined,
  ) {
    if (!loaded.current) return false;
    const from = snapshot.current;
    const booking = from.find((item) => item.id === id);
    const next = booking && change(booking);
    if (!next) return false;
    commit(from.map((item) => (item.id === id ? next : item)));
    return true;
  }

  function setBookingStatus(id: string, status: BookingStatus) {
    return update(id, (record) => reviseBooking(record, status, Date.now()));
  }

  function rateBooking(id: string, rating: number) {
    if (!isRating(rating)) return false;
    return update(id, (record) =>
      record.status === "completed" && record.rating === undefined
        ? { ...record, rating }
        : undefined,
    );
  }

  function recordPayment(id: string) {
    return update(id, (record) =>
      record.status === "completed" && record.paidAt === undefined
        ? {
            ...record,
            paidAt: Math.max(Date.now(), record.history.at(-1)?.at ?? 0),
          }
        : undefined,
    );
  }

  return (
    <BookingContext.Provider
      value={{
        ready,
        storageError,
        bookings,
        createBooking,
        setBookingStatus,
        rateBooking,
        recordPayment,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useServiceBookings() {
  const state = useContext(BookingContext);
  if (!state)
    throw new Error("Service bookings require ServiceBookingProvider.");
  return state;
}
