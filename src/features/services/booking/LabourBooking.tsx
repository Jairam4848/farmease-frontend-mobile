import { Image } from "expo-image";
import { router, type Href } from "expo-router";
import { useRef, useState } from "react";
import { Keyboard, StyleSheet, Text, View } from "react-native";

import { AppInput } from "@/components/ui/AppInput";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import {
  formatTaskDate,
  getLocalDateKey,
} from "@/features/dashboard/task-schedule";
import { formatRupees, positiveNumber } from "@/features/dashboard/theme";
import { isFarmDate } from "@/features/farm/farm-model";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";
import type { LandParcel } from "@/features/onboarding/flow-model";

import { useServiceBookings } from "./booking-store";

const labourPhoto = require("../../../../assets/images/services/labour.jpg");
const activities = [
  "Harvesting",
  "Sowing",
  "Weeding",
  "Land preparation",
] as const;
type Activity = (typeof activities)[number];

const crews = [
  {
    id: "field-harvest",
    name: "Field & Harvest Crew",
    area: "Warangal",
    skills: ["Harvesting", "Weeding", "Sowing"],
    capacity: 24,
    rate: 550,
    closed: 0,
  },
  {
    id: "green-rows",
    name: "Green Rows Workers",
    area: "Hanamkonda",
    skills: ["Land preparation", "Sowing", "Weeding"],
    capacity: 16,
    rate: 500,
    closed: 2,
  },
  {
    id: "seasonal-farm",
    name: "Seasonal Farm Collective",
    area: "Jangaon",
    skills: ["Harvesting", "Land preparation", "Weeding"],
    capacity: 32,
    rate: 610,
    closed: 6,
  },
] as const;

type Crew = (typeof crews)[number];

type LabourJob = {
  farm: LandParcel;
  crop: string;
  activity: Activity;
  acres: number;
  workers: number;
  date: string;
};

const body = "text-[12px] leading-[17px] text-[#465C5D]";
const title = "text-[14px] font-semibold leading-[19px] text-[#183438]";
const panel = "gap-2 rounded-[14px] border border-[#D9DFD3] bg-[#FFFDF4] p-2.5";

export function LabourBooking({ providerId }: { providerId?: string }) {
  const { account } = useOnboardingFlow();
  const farms = account?.parcels ?? [];
  const defaultFarm = farms[0];
  const { createBooking, bookings, ready, storageError } = useServiceBookings();
  const [farmId, setFarmId] = useState(defaultFarm?.id ?? "");
  const [crop, setCrop] = useState(defaultFarm?.crop ?? "");
  const [activity, setActivity] = useState<Activity>("Harvesting");
  const [area, setArea] = useState(
    defaultFarm ? String(defaultFarm.acres) : "",
  );
  const [workers, setWorkers] = useState("");
  const [date, setDate] = useState(getLocalDateKey);
  const [query, setQuery] = useState(
    () => crews.find((crew) => crew.id === providerId)?.name ?? "",
  );
  const [job, setJob] = useState<LabourJob | null>(null);
  const [selected, setSelected] = useState<Crew | null>(null);
  const [error, setError] = useState<string | null>(null);
  const submitting = useRef(false);
  const farm = farms.find((item) => item.id === farmId);
  const crops = [
    ...new Set(
      [
        farm?.crop,
        ...(account?.farmCrops ?? [])
          .filter((item) => item.parcelId === farmId)
          .map((item) => item.name),
      ].filter((value): value is string =>
        Boolean(value && value.trim().toLowerCase() !== "fallow"),
      ),
    ),
  ];

  function pickFarm(id: string) {
    const next = farms.find((item) => item.id === id);
    if (!next) return;
    setFarmId(id);
    setCrop(next.crop.trim().toLowerCase() === "fallow" ? "" : next.crop);
    setArea(String(next.acres));
  }

  function search() {
    setError(null);
    const acres = positiveNumber(area);
    if (
      !farm ||
      !crop.trim() ||
      crop.trim().toLowerCase() === "fallow" ||
      acres === null ||
      acres > farm.acres
    ) {
      setError("Choose a farm and crop, and enter an area within that farm.");
      return;
    }
    const count = Number(workers);
    if (
      !/^\d+$/.test(workers.trim()) ||
      !Number.isSafeInteger(count) ||
      count < 1 ||
      count > 99
    ) {
      setError("Enter a whole number from 1 to 99 for workers.");
      return;
    }
    const bookingDate = date.trim();
    if (!isFarmDate(bookingDate) || bookingDate < getLocalDateKey()) {
      setError("Enter today or a future date in YYYY-MM-DD format.");
      return;
    }
    setSelected(null);
    setJob({
      farm,
      crop: crop.trim(),
      activity,
      acres,
      workers: count,
      date: bookingDate,
    });
    Keyboard.dismiss();
  }

  function availableWorkers(crew: Crew, work: LabourJob) {
    if (new Date(`${work.date}T12:00:00`).getDay() === crew.closed) return 0;
    const reserved = bookings
      .filter(
        (booking) =>
          booking.kind === "labour" &&
          booking.date === work.date &&
          booking.provider === crew.name &&
          booking.status !== "cancelled",
      )
      .reduce(
        (sum, booking) =>
          sum +
          (Number(
            booking.details.find((detail) => detail.label === "Workers")?.value,
          ) || 0),
        0,
      );
    return Math.max(0, crew.capacity - reserved);
  }

  async function confirm() {
    if (!selected || !job || !ready || submitting.current) return;
    if (
      job.date < getLocalDateKey() ||
      availableWorkers(selected, job) < job.workers
    ) {
      setError(
        "That crew no longer fits this date and worker count. Select another group or edit the work.",
      );
      return;
    }
    setError(null);
    submitting.current = true;
    try {
      const booking = await createBooking({
        kind: "labour",
        provider: selected.name,
        date: job.date,
        title: `${job.crop} · ${job.activity}`,
        location: job.farm.location,
        total: selected.rate * job.workers,
        details: [
          { label: "Farm", value: job.farm.name },
          { label: "Crop", value: job.crop },
          { label: "Activity", value: job.activity },
          { label: "Area", value: `${job.acres} acres` },
          { label: "Workers", value: String(job.workers) },
          {
            label: "Rate",
            value: `${formatRupees(selected.rate)} per worker / day`,
          },
        ],
      });
      router.replace({
        pathname: "/(tabs)/booking/[section]",
        params: { section: "bookings", bookingId: booking.id },
      } as Href);
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not save the booking.",
      );
    } finally {
      submitting.current = false;
    }
  }

  if (!farms.length) {
    return (
      <View className={panel}>
        <Text className={title}>Register a farm to book labor</Text>
        <Text className={body}>
          You’ll select a registered parcel for the crew before searching.
        </Text>
        <Action
          label="Open My Farm"
          onPress={() => router.navigate("/(tabs)/farm")}
        />
      </View>
    );
  }

  const matchQuery = query.trim().toLowerCase();
  const matches = job
    ? crews.filter(
        (crew) =>
          crew.skills.some((skill) => skill === job.activity) &&
          `${crew.name} ${crew.area}`.toLowerCase().includes(matchQuery),
      )
    : [];

  return (
    <FarmReveal className="gap-2.5">
      <View className="overflow-hidden rounded-[15px] border border-[#D9E2D9] bg-[#E8F0EB]">
        {!job && (
          <View className="relative h-[52px] overflow-hidden">
            <Image
              source={labourPhoto}
              contentFit="cover"
              contentPosition="center"
              style={StyleSheet.absoluteFill}
              accessible={false}
            />
          </View>
        )}
        <View className="flex-row items-start gap-2 px-2.5 py-2">
          <FarmIcon name="community" size={17} color="#24494C" />
          <View className="min-w-0 flex-1">
            <Text className={title}>
              {job ? `${job.crop} · ${job.activity}` : "Find a field crew"}
            </Text>
            <Text className={body}>
              {job
                ? `${formatTaskDate(job.date)} · ${job.workers} workers · ${job.farm.name}`
                : "Compare sample crews and book one day of farm work."}
            </Text>
          </View>
        </View>
      </View>

      {!job ? (
        <View className={panel}>
          <OptionGroup
            label="Registered farm"
            labels={farms.map(({ id, name, location }) => ({
              value: id,
              label: `${name} · ${location}`,
            }))}
            value={farmId}
            onSelect={pickFarm}
          />
          {!!crops.length && (
            <OptionGroup
              label="Registered crops"
              labels={crops.map((item) => ({ value: item, label: item }))}
              value={crop}
              onSelect={setCrop}
            />
          )}
          <AppInput
            label="Crop"
            value={crop}
            onChangeText={setCrop}
            placeholder="e.g. Cotton"
            maxLength={80}
          />
          <OptionGroup
            label="Activity"
            labels={activities.map((item) => ({ value: item, label: item }))}
            value={activity}
            onSelect={setActivity}
          />
          <AppInput
            label="Work area in acres"
            value={area}
            onChangeText={setArea}
            inputMode="decimal"
            maxLength={12}
            placeholder="e.g. 5"
          />
          <AppInput
            label="Number of workers"
            value={workers}
            onChangeText={setWorkers}
            inputMode="numeric"
            maxLength={2}
            placeholder="e.g. 20"
          />
          <AppInput
            label="Booking date"
            value={date}
            onChangeText={setDate}
            maxLength={10}
            placeholder="YYYY-MM-DD"
          />
          {error && <Feedback message={error} />}
          <Action label="Search available crews" onPress={search} />
        </View>
      ) : (
        <>
          <View className="flex-row flex-wrap items-center justify-between gap-1.5">
            <Text accessibilityRole="header" className={title}>
              Labor groups
            </Text>
            <Action
              secondary
              label="Edit work details"
              onPress={() => {
                setError(null);
                setJob(null);
                setSelected(null);
              }}
            />
          </View>
          <AppInput
            label="Filter by crew or location"
            value={query}
            onChangeText={setQuery}
            placeholder="e.g. Warangal"
            maxLength={80}
          />
          {matches.length === 0 && (
            <View className={panel}>
              <Text className={body}>
                No crews match this search. Clear the filter or change the
                activity.
              </Text>
            </View>
          )}
          {matches.map((crew) => {
            const available = availableWorkers(crew, job);
            const disabled = available < job.workers;
            return (
              <FarmPressable
                key={crew.name}
                accessibilityRole="radio"
                accessibilityState={{
                  checked: selected?.name === crew.name,
                  disabled,
                }}
                disabled={disabled}
                onPress={() => {
                  setSelected(crew);
                  setError(null);
                }}
                className="min-h-[58px] rounded-[12px] border px-2.5 py-2"
                style={
                  selected?.name === crew.name
                    ? styles.selected
                    : styles.unselected
                }
              >
                <View className="flex-row flex-wrap justify-between gap-x-2">
                  <Text className={title}>{crew.name}</Text>
                  <Text className="text-[12px] font-semibold text-[#255356]">
                    {formatRupees(crew.rate)} / worker
                  </Text>
                </View>
                <Text className={body}>
                  {crew.area} ·{" "}
                  {available ? `${available} available` : "Unavailable"}
                  {disabled && available > 0 ? " · below requested count" : ""}
                </Text>
              </FarmPressable>
            );
          })}
          {selected && (
            <View className="gap-1.5 rounded-[14px] border border-[#D9DEC2] bg-[#F3F4D9] p-2.5">
              <Text accessibilityRole="header" className={title}>
                Review booking
              </Text>
              <Text className={body}>
                {selected.name} · {job.acres} acres · {job.farm.location}
              </Text>
              <Text className="text-[13px] font-semibold text-[#183438]">
                {formatRupees(selected.rate * job.workers)} estimated for{" "}
                {job.workers} workers, one day
              </Text>
              <Text className={body}>
                Saved on this device. No crew is dispatched and no payment is
                charged.
              </Text>
              <Action
                label="Confirm demo booking"
                disabled={!ready}
                onPress={() => void confirm()}
              />
            </View>
          )}
          {storageError && <Feedback message={storageError} />}
          {error && <Feedback message={error} />}
        </>
      )}
    </FarmReveal>
  );
}

function Action({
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
      disabled={disabled}
      onPress={onPress}
      className="min-h-[44px] flex-row items-center justify-center gap-1.5 rounded-[9px] px-2.5 py-1.5"
      style={secondary ? styles.secondary : styles.primary}
    >
      <Text
        className={
          secondary
            ? "text-[12px] font-semibold text-[#24494C]"
            : "text-[13px] font-semibold text-[#FFFDF4]"
        }
      >
        {label}
      </Text>
      <FarmIcon
        name="forward"
        size={14}
        color={secondary ? "#24494C" : "#E5EDAA"}
      />
    </FarmPressable>
  );
}

function OptionGroup<T extends string>({
  label,
  labels,
  value,
  onSelect,
}: {
  label: string;
  labels: readonly { value: T; label: string }[];
  value: string;
  onSelect: (value: T) => void;
}) {
  return (
    <View className="gap-0.5">
      <Text className={title}>{label}</Text>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        className="flex-row flex-wrap gap-x-1.5"
      >
        {labels.map((item) => (
          <FarmPressable
            key={item.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: value === item.value }}
            onPress={() => onSelect(item.value)}
            className="min-h-[44px] max-w-full justify-center"
          >
            <View
              className="min-h-[28px] justify-center rounded-full border px-2"
              style={value === item.value ? styles.selected : styles.unselected}
            >
              <Text className="text-[12px] leading-[16px] text-[#183438]">
                {item.label}
              </Text>
            </View>
          </FarmPressable>
        ))}
      </View>
    </View>
  );
}

function Feedback({ message }: { message: string }) {
  return (
    <Text
      accessibilityRole="alert"
      className="text-[13px] leading-[18px] text-[#883C2C]"
    >
      {message}
    </Text>
  );
}

const styles = StyleSheet.create({
  selected: { backgroundColor: "#E1ECD4", borderColor: "#81A389" },
  unselected: { backgroundColor: "#FFFDF4", borderColor: "#D9DFD3" },
  primary: { backgroundColor: "#24494C" },
  secondary: { backgroundColor: "#E8F0EB" },
});
