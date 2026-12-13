import { router, type Href } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";

import {
  FarmIcon,
  type FarmIconName,
} from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { formatTaskDate } from "@/features/dashboard/task-schedule";
import { formatRupees } from "@/features/dashboard/theme";

import { bookingStages } from "./booking-model";
import {
  type BookingStatus,
  type ServiceBooking,
  useServiceBookings,
} from "./booking-store";

const statusTitles: Record<BookingStatus, string> = {
  upcoming: "Booking confirmed",
  "en-route": "On the way",
  arrived: "Arrived",
  completed: "Work completed",
  cancelled: "Cancelled",
};

const filters = ["Upcoming", "Active", "Completed", "Cancelled"] as const;
type BookingFilter = (typeof filters)[number];

const slate = "#1D3D44";
const titleText = "text-[14px] font-semibold leading-[19px] text-[#1D3D44]";
const bodyText = "text-[13px] leading-[18px] text-[#536665]";
const panel = "gap-2 rounded-[14px] border border-[#DDE4DF] bg-[#FFFCF5] p-2.5";
const eventTime = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});

const bookingIcons: Record<ServiceBooking["kind"], FarmIconName> = {
  labour: "community",
  tractor: "tractor",
  machinery: "settings",
  "cold-storage": "snow",
  transport: "truck",
  warehouses: "storage",
};

function categoryFor(status: BookingStatus): BookingFilter {
  if (status === "upcoming") return "Upcoming";
  if (status === "completed") return "Completed";
  if (status === "cancelled") return "Cancelled";
  return "Active";
}

function goToBooking(bookingId: string) {
  router.push({
    pathname: "/(tabs)/booking/[section]",
    params: { section: "bookings", bookingId },
  } as Href);
}

function browseServices() {
  router.navigate("/(tabs)/services");
}

export function BookingManagement({
  bookingId,
  status,
}: {
  bookingId?: string;
  status?: string;
}) {
  const { bookings, ready, storageError } = useServiceBookings();

  if (!ready) {
    return (
      <View className={panel}>
        <Text accessibilityRole="header" className={titleText}>
          {storageError ? "Bookings unavailable" : "Loading bookings"}
        </Text>
        <Text className={bodyText}>
          {storageError ?? "Opening your saved records."}
        </Text>
      </View>
    );
  }

  if (!bookingId)
    return (
      <BookingList
        key={status ?? "upcoming"}
        bookings={bookings}
        status={status}
        storageError={storageError}
      />
    );

  const booking = bookings.find(({ id }) => id === bookingId);
  if (booking) {
    return (
      <BookingDetail
        key={booking.id}
        booking={booking}
        storageError={storageError}
      />
    );
  }

  return (
    <View className={panel}>
      <Text accessibilityRole="header" className={titleText}>
        Booking unavailable
      </Text>
      <Text className={bodyText}>
        This booking could not be found on this device.
      </Text>
      <BookingButton
        label="Open My Bookings"
        onPress={() =>
          router.replace({
            pathname: "/(tabs)/booking/[section]",
            params: { section: "bookings" },
          } as Href)
        }
      />
    </View>
  );
}

function BookingList({
  bookings,
  status,
  storageError,
}: {
  bookings: ServiceBooking[];
  status?: string;
  storageError: string | null;
}) {
  const [selected, setSelected] = useState<BookingFilter>(
    () =>
      filters.find((value) => value.toLowerCase() === status?.toLowerCase()) ??
      "Upcoming",
  );
  const active = bookings.filter(
    (booking) => categoryFor(booking.status) === "Active",
  ).length;
  const shown = bookings.filter(
    (booking) => categoryFor(booking.status) === selected,
  );

  return (
    <FarmReveal className="gap-2">
      <BookingStorageMessage message={storageError} />
      <View className="flex-row items-center gap-2.5 rounded-[14px] bg-[#183A42] px-3 py-2.5">
        <View className="h-[34px] w-[34px] items-center justify-center rounded-[9px] bg-[#E2E9AC]">
          <FarmIcon name="clipboard" size={17} color={slate} />
        </View>
        <View className="min-w-0 flex-1">
          <Text
            accessibilityRole="header"
            className="text-[14px] font-semibold text-[#FAF8EF]"
          >
            Your bookings
          </Text>
          <Text className="text-[12px] leading-[17px] text-[#D0E0D8]">
            {active} active · Saved on this device
          </Text>
        </View>
      </View>

      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Booking status filter"
        className="flex-row flex-wrap gap-x-1.5"
      >
        {filters.map((label) => {
          const checked = selected === label;
          return (
            <FarmPressable
              key={label}
              accessibilityRole="radio"
              accessibilityState={{ checked }}
              onPress={() => setSelected(label)}
              className="min-h-[44px] min-w-[44px] justify-center"
            >
              <View
                className="min-h-[29px] justify-center rounded-full border px-2"
                style={{
                  backgroundColor: checked ? "#244953" : "#F4F6EB",
                  borderColor: checked ? "#244953" : "#CEDBD2",
                }}
              >
                <Text
                  className="text-[12px] font-medium leading-[17px]"
                  style={{ color: checked ? "#FFFCF5" : slate }}
                >
                  {label}
                </Text>
              </View>
            </FarmPressable>
          );
        })}
      </View>

      {shown.length ? (
        <View className="overflow-hidden rounded-[14px] border border-[#DAE2DB] bg-[#FFFCF5]">
          {shown.map((booking, index) => (
            <FarmPressable
              key={booking.id}
              accessibilityRole="button"
              onPress={() => goToBooking(booking.id)}
              className={`min-h-[54px] flex-row items-center gap-2 px-2.5 py-2 active:bg-[#E9F0E8] ${index ? "border-t border-[#E2E8DF]" : ""}`}
            >
              <View className="h-[30px] w-[30px] shrink-0 items-center justify-center rounded-lg bg-[#DAE8E1]">
                <FarmIcon
                  name={bookingIcons[booking.kind]}
                  size={16}
                  color={slate}
                />
              </View>
              <View className="min-w-0 flex-1">
                <Text className={titleText}>{booking.title}</Text>
                <Text className={bodyText}>
                  {booking.provider} · {formatTaskDate(booking.date)}
                </Text>
              </View>
              <FarmIcon name="chevron" size={15} color={slate} />
            </FarmPressable>
          ))}
        </View>
      ) : (
        <View className={panel}>
          <View className="flex-row items-start gap-2">
            <View className="h-[30px] w-[30px] items-center justify-center rounded-lg bg-[#E5EBDD]">
              <FarmIcon name="clipboard" size={15} color={slate} />
            </View>
            <View className="min-w-0 flex-1">
              <Text className={titleText}>
                No {selected.toLowerCase()} bookings
              </Text>
              <Text className={bodyText}>
                {bookings.length
                  ? "Choose another status to see your bookings."
                  : "Book a service to see its progress here."}
              </Text>
            </View>
          </View>
          {!bookings.length && (
            <BookingButton label="Browse services" onPress={browseServices} />
          )}
        </View>
      )}
    </FarmReveal>
  );
}

const progressActions = {
  upcoming: { status: "en-route", label: "Mark provider on the way" },
  "en-route": { status: "arrived", label: "Mark arrival" },
  arrived: { status: "completed", label: "Mark work completed" },
} as const;

function BookingDetail({
  booking,
  storageError,
}: {
  booking: ServiceBooking;
  storageError: string | null;
}) {
  const { setBookingStatus, rateBooking, recordPayment } = useServiceBookings();
  const [rating, setRating] = useState(booking.rating ?? 0);
  const [message, setMessage] = useState<string>();
  const facility =
    booking.kind === "cold-storage" || booking.kind === "warehouses";
  const facilityTitles = {
    ...statusTitles,
    "en-route": "Drop-off scheduled",
    arrived: "Produce received",
  };
  const timelineTitles = facility ? facilityTitles : statusTitles;
  const facilityActions = {
    upcoming: "Schedule drop-off",
    "en-route": "Mark produce received",
    arrived: "Complete storage booking",
  };
  const next =
    booking.status === "completed" || booking.status === "cancelled"
      ? undefined
      : progressActions[booking.status];
  const canCancel =
    booking.status === "upcoming" || booking.status === "en-route";

  function changeStatus(status: BookingStatus) {
    setMessage(
      setBookingStatus(booking.id, status)
        ? undefined
        : "The booking has already changed.",
    );
  }

  function submitRating() {
    setMessage(
      rateBooking(booking.id, rating)
        ? undefined
        : "This rating could not be saved.",
    );
  }

  function submitPayment() {
    setMessage(
      recordPayment(booking.id)
        ? undefined
        : "This demo payment could not be recorded.",
    );
  }

  return (
    <FarmReveal className="gap-2.5" animateLayout>
      <BookingStorageMessage message={storageError} />
      <View className="gap-2 rounded-[15px] bg-[#183A42] p-3">
        <View className="flex-row items-start gap-2.5">
          <View className="h-[34px] w-[34px] items-center justify-center rounded-[9px] bg-[#E2E9AC]">
            <FarmIcon
              name={bookingIcons[booking.kind]}
              size={18}
              color={slate}
            />
          </View>
          <View className="min-w-0 flex-1">
            <Text
              accessibilityRole="header"
              className="text-[16px] font-semibold leading-5 text-[#FAF8EF]"
            >
              {booking.title}
            </Text>
            <Text className="text-[13px] leading-[18px] text-[#D0E0D8]">
              {booking.provider}
            </Text>
          </View>
        </View>
        <View className="flex-row flex-wrap items-center justify-between gap-2 border-t border-[#547071] pt-2">
          <Text className="text-[12px] font-medium text-[#E3EABC]">
            {timelineTitles[booking.status]}
          </Text>
          <Text className="text-[13px] font-semibold text-[#FAF8EF]">
            {formatRupees(booking.total)} estimate
          </Text>
        </View>
      </View>

      <View className={panel}>
        <Text accessibilityRole="header" className={titleText}>
          Booking details
        </Text>
        <Detail label="Date" value={formatTaskDate(booking.date)} />
        <Detail label="Location" value={booking.location} />
        {booking.details.map(({ label, value }, index) => (
          <Detail key={label + index} label={label} value={value} />
        ))}
      </View>

      <View className={panel}>
        <View className="flex-row items-center gap-1.5">
          <FarmIcon name="pin" size={16} color={slate} />
          <Text accessibilityRole="header" className={titleText}>
            {facility ? "Storage progress" : "Arrival & progress"}
          </Text>
        </View>
        <Text className={bodyText}>Demo status. Update progress manually.</Text>
        {(booking.status === "cancelled"
          ? booking.history.map(({ status }) => status)
          : bookingStages
        ).map((stage) => {
          const event = booking.history.find(({ status }) => status === stage);
          return (
            <View
              key={stage}
              className="min-h-[32px] flex-row items-center gap-2"
            >
              <View
                className={`h-[19px] w-[19px] items-center justify-center rounded-full ${event ? "bg-[#DEE9D9]" : "border border-[#D4DED3]"}`}
              >
                {event && (
                  <FarmIcon
                    name={stage === "cancelled" ? "close" : "check"}
                    size={11}
                    color={slate}
                  />
                )}
              </View>
              <Text className="min-w-0 flex-1 text-[12px] text-[#23454A]">
                {timelineTitles[stage]}
              </Text>
              {event && (
                <Text className="max-w-[48%] shrink text-right text-[11px] text-[#536665]">
                  {eventTime.format(event.at)}
                </Text>
              )}
            </View>
          );
        })}
        {next && (
          <BookingButton
            label={
              facility && booking.status in facilityActions
                ? facilityActions[
                    booking.status as keyof typeof facilityActions
                  ]
                : next.label
            }
            onPress={() => changeStatus(next.status)}
          />
        )}
        {canCancel && (
          <BookingButton
            label="Cancel booking"
            secondary
            onPress={() => changeStatus("cancelled")}
          />
        )}
      </View>

      {booking.status === "completed" && (
        <View className={panel}>
          <Text accessibilityRole="header" className={titleText}>
            Rating and payment
          </Text>
          {booking.rating !== undefined ? (
            <Detail label="Rating submitted" value={`${booking.rating} of 5`} />
          ) : (
            <>
              <Text className={bodyText}>Rate the service from 1 to 5.</Text>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Service rating"
                className="flex-row flex-wrap gap-1"
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <FarmPressable
                    key={value}
                    accessibilityRole="radio"
                    accessibilityLabel={`${value} of 5`}
                    accessibilityState={{ checked: rating === value }}
                    className="min-h-[44px] min-w-[44px] items-center justify-center"
                    onPress={() => setRating(value)}
                  >
                    <View
                      className="h-[30px] min-w-[30px] items-center justify-center rounded-full"
                      style={{
                        backgroundColor:
                          value === rating ? "#244953" : "#E8ECE2",
                      }}
                    >
                      <Text
                        className="text-[13px] font-semibold"
                        style={{ color: value === rating ? "#FFFCF5" : slate }}
                      >
                        {value}
                      </Text>
                    </View>
                  </FarmPressable>
                ))}
              </View>
              <BookingButton
                label="Submit rating"
                onPress={submitRating}
                disabled={rating === 0}
              />
            </>
          )}
          {booking.paidAt !== undefined ? (
            <Detail
              label="Demo payment recorded"
              value={`${formatRupees(booking.total)} · ${eventTime.format(booking.paidAt)}`}
            />
          ) : (
            <>
              <Text className={bodyText}>
                Record the estimated charge here. No money is collected.
              </Text>
              <BookingButton
                label="Record demo payment"
                secondary
                onPress={submitPayment}
              />
            </>
          )}
        </View>
      )}
      {message && (
        <Text accessibilityLiveRegion="polite" className={bodyText}>
          {message}
        </Text>
      )}
    </FarmReveal>
  );
}

function BookingStorageMessage({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <Text
      accessibilityLiveRegion="polite"
      className="rounded-[10px] bg-[#FBE9D9] px-2.5 py-2 text-[13px] leading-[18px] text-[#744025]"
    >
      {message}
    </Text>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row flex-wrap items-start justify-between gap-x-3 gap-y-0.5 border-t border-[#E1E7DC] pt-1.5">
      <Text className="shrink text-[12px] text-[#536665]">{label}</Text>
      <Text className="shrink text-[13px] font-medium text-[#1D3D44]">
        {value}
      </Text>
    </View>
  );
}

function BookingButton({
  label,
  onPress,
  secondary = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <FarmPressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      className="min-h-[44px] flex-row items-center justify-between gap-2 rounded-[10px] border px-2.5 py-1.5"
      style={{
        borderColor: secondary ? "#CDDACF" : "#244953",
        backgroundColor: secondary ? "#EEF3E8" : "#244953",
        opacity: disabled ? 0.58 : 1,
      }}
    >
      <Text
        className="min-w-0 shrink text-[13px] font-semibold"
        style={{ color: secondary ? slate : "#FFFCF5" }}
      >
        {label}
      </Text>
      <FarmIcon
        name="forward"
        size={15}
        color={secondary ? slate : "#FFFCF5"}
      />
    </FarmPressable>
  );
}
