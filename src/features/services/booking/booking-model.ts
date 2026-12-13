import { getLocalDateKey } from "@/features/dashboard/task-schedule";
import { isFarmDate } from "@/features/farm/farm-model";

export const bookingKinds = [
  "labour",
  "tractor",
  "machinery",
  "cold-storage",
  "transport",
  "warehouses",
] as const;
export type BookingKind = (typeof bookingKinds)[number];

export const bookingStages = [
  "upcoming",
  "en-route",
  "arrived",
  "completed",
] as const;
export type BookingStatus = (typeof bookingStages)[number] | "cancelled";
export type BookingDraft = {
  kind: BookingKind;
  provider: string;
  date: string;
  title: string;
  location: string;
  total: number;
  details: { label: string; value: string }[];
};
export type BookingEvent = { status: BookingStatus; at: number };
export type ServiceBooking = BookingDraft & {
  id: string;
  status: BookingStatus;
  history: BookingEvent[];
  rating?: number;
  paidAt?: number;
};

function dateIsValid(value: unknown): value is string {
  return typeof value === "string" && isFarmDate(value);
}

function goodText(value: unknown): value is string {
  return (
    typeof value === "string" && value.trim().length > 0 && value.length <= 300
  );
}

function goodTimestamp(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    Number.isFinite(new Date(value).getTime())
  );
}

function isDraft(value: unknown): value is BookingDraft {
  if (!value || typeof value !== "object") return false;
  const draft = value as Partial<BookingDraft>;
  return (
    bookingKinds.includes(draft.kind as BookingKind) &&
    goodText(draft.provider) &&
    dateIsValid(draft.date) &&
    goodText(draft.title) &&
    goodText(draft.location) &&
    typeof draft.total === "number" &&
    Number.isFinite(draft.total) &&
    draft.total >= 0 &&
    draft.total <= Number.MAX_SAFE_INTEGER / 100 &&
    Array.isArray(draft.details) &&
    draft.details.length <= 18 &&
    draft.details.every(
      (detail) => detail && goodText(detail.label) && goodText(detail.value),
    )
  );
}

function canChange(from: BookingStatus, to: BookingStatus) {
  if (to === "cancelled") return from === "upcoming" || from === "en-route";
  const index = bookingStages.indexOf(from as (typeof bookingStages)[number]);
  return (
    index >= 0 &&
    index < bookingStages.length - 1 &&
    bookingStages[index + 1] === to
  );
}

export function buildBooking(
  draft: BookingDraft,
  id: string,
  at: number,
): ServiceBooking {
  if (!isDraft(draft))
    throw new Error("Check the farm, provider, date, and booking details.");
  if (draft.date < getLocalDateKey(new Date(at))) {
    throw new Error("Choose today or a later date.");
  }
  return {
    kind: draft.kind,
    id,
    provider: draft.provider.trim(),
    date: draft.date,
    title: draft.title.trim(),
    location: draft.location.trim(),
    total: Math.round(draft.total * 100) / 100,
    details: draft.details.map(({ label, value }) => ({
      label: label.trim(),
      value: value.trim(),
    })),
    status: "upcoming",
    history: [{ status: "upcoming", at }],
  };
}

export function reviseBooking(
  booking: ServiceBooking,
  status: BookingStatus,
  at: number,
): ServiceBooking | undefined {
  if (!canChange(booking.status, status)) return;
  return {
    ...booking,
    status,
    history: [
      ...booking.history,
      { status, at: Math.max(at, booking.history.at(-1)?.at ?? at) },
    ],
  };
}

export function matchesBooking(a: ServiceBooking, b: ServiceBooking) {
  return (
    (a.status === "upcoming" ||
      a.status === "en-route" ||
      a.status === "arrived") &&
    a.kind === b.kind &&
    a.provider === b.provider &&
    a.date === b.date &&
    a.title === b.title &&
    a.location === b.location &&
    a.total === b.total &&
    a.details.length === b.details.length &&
    a.details.every(
      ({ label, value }, index) =>
        label === b.details[index]?.label && value === b.details[index]?.value,
    )
  );
}

export function isRating(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 5
  );
}

function isBooking(value: unknown): value is ServiceBooking {
  if (!isDraft(value)) return false;
  const item = value as ServiceBooking;
  const history = item.history;
  if (
    !goodText(item.id) ||
    !Array.isArray(history) ||
    history.length < 1 ||
    history.length > 4
  )
    return false;
  if (
    !history.every((event, index) => {
      if (!event || !goodTimestamp(event.at)) return false;
      if (index === 0) return event.status === "upcoming";
      return (
        event.at >= history[index - 1].at &&
        canChange(history[index - 1].status, event.status)
      );
    })
  )
    return false;
  if (item.status !== history[history.length - 1].status) return false;
  if (
    item.rating !== undefined &&
    (item.status !== "completed" || !isRating(item.rating))
  )
    return false;
  return (
    item.paidAt === undefined ||
    (item.status === "completed" &&
      goodTimestamp(item.paidAt) &&
      item.paidAt >= history[history.length - 1].at)
  );
}

export function readBookings(raw: string | null): ServiceBooking[] {
  if (raw === null) return [];
  const data: unknown = JSON.parse(raw);
  if (!Array.isArray(data) || !data.every(isBooking)) {
    throw new Error("The saved bookings could not be read.");
  }
  return data;
}

const dayInMilliseconds = 86_400_000;

function storageWindow(booking: BookingDraft) {
  const tons = Number(
    booking.details
      .find(({ label }) => label === "Capacity reserved")
      ?.value.split(" ")[0],
  );
  const days = Number(
    booking.details
      .find(({ label }) => label === "Storage period")
      ?.value.split(" ")[0],
  );
  if (
    !Number.isFinite(tons) ||
    tons <= 0 ||
    !Number.isInteger(days) ||
    days < 1 ||
    days > 90
  )
    return;
  const start = Date.parse(booking.date);
  return { start, end: start + days * dayInMilliseconds, tons };
}

export function availableStorageCapacity(
  bookings: ServiceBooking[],
  kind: BookingKind,
  provider: string,
  date: string,
  days: number,
  capacity: number,
) {
  const start = Date.parse(date);
  const end = start + days * dayInMilliseconds;
  const windows = bookings
    .filter(
      (booking) =>
        booking.kind === kind &&
        booking.provider === provider &&
        booking.status !== "cancelled" &&
        booking.status !== "completed",
    )
    .flatMap((booking) => storageWindow(booking) ?? [])
    .filter((window) => window.start < end && window.end > start);

  let available = capacity;
  for (let day = start; day < end; day += dayInMilliseconds) {
    const reserved = windows.reduce(
      (total, window) =>
        window.start <= day && day < window.end ? total + window.tons : total,
      0,
    );
    available = Math.min(available, capacity - reserved);
  }
  return Math.max(0, Math.round(available * 1000) / 1000);
}

export function hasStorageCapacity(
  booking: ServiceBooking,
  bookings: ServiceBooking[],
  capacity: number,
) {
  const window = storageWindow(booking);
  return (
    window &&
    window.tons <=
      availableStorageCapacity(
        bookings,
        booking.kind,
        booking.provider,
        booking.date,
        (window.end - window.start) / dayInMilliseconds,
        capacity,
      )
  );
}
