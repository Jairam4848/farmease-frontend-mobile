import { Image } from "expo-image";
import { router, type Href } from "expo-router";
import { useState } from "react";
import { Keyboard, StyleSheet, Text, View } from "react-native";

import { AppInput } from "@/components/ui/AppInput";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { getLocalDateKey } from "@/features/dashboard/task-schedule";
import { positiveNumber } from "@/features/dashboard/theme";
import { isFarmDate } from "@/features/farm/farm-model";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";

import { services } from "../service-content";
import { availableStorageCapacity } from "./booking-model";
import { useServiceBookings } from "./booking-store";
import {
  capacityLabel,
  catalogues,
  catalogueProviders,
  isCatalogueKind,
  isProviderOpen,
  isStorage,
  type CatalogueKind,
  type CatalogueProvider,
} from "./catalogue-data";

const panel = "gap-2 rounded-[13px] border border-[#D8E2DE] bg-[#FFFDFA] p-2.5";
const label = "text-[13px] font-semibold leading-[17px] text-[#1A3D37]";
const muted = "text-[12px] leading-[17px] text-[#48625C]";
const control =
  "min-h-[44px] min-w-[44px] items-center justify-center rounded-[9px] px-2.5 active:opacity-75";
const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});
const activities = [
  "Land preparation",
  "Ploughing",
  "Sowing",
  "Harvesting",
] as const;

type Plans = {
  farm: string;
  activity: string;
  amount: string;
  date: string;
  time: string;
  location: string;
  destination: string;
  product: string;
  days: string;
};
type PlanField = keyof Plans;
type Detail = { label: string; value: string };

export function ServiceCatalogue({
  section,
  providerId,
}: {
  section: string;
  providerId?: string;
}) {
  if (section === "inputs") return <FarmInputs />;
  if (!isCatalogueKind(section)) {
    return (
      <Text className={muted}>This service catalogue is unavailable.</Text>
    );
  }
  return (
    <ProviderCatalogue
      key={section + ":" + (providerId ?? "")}
      kind={section}
      providerId={providerId}
    />
  );
}

function ProviderCatalogue({
  kind,
  providerId,
}: {
  kind: CatalogueKind;
  providerId?: string;
}) {
  const { account } = useOnboardingFlow();
  const { bookings, ready, storageError, createBooking } = useServiceBookings();
  const farms = account?.parcels ?? [];
  const initialFarm = farms[0];
  const catalogue = catalogues[kind];
  const providers = catalogueProviders[kind];
  const storage = isStorage(kind);
  const requiringFarm = kind === "tractor";
  const [plan, setPlan] = useState<Plans>({
    farm: initialFarm?.id ?? "",
    activity: activities[0],
    amount: requiringFarm && initialFarm ? String(initialFarm.acres) : "",
    date: getLocalDateKey(),
    time: "08:00",
    location: requiringFarm ? (initialFarm?.location ?? "") : "",
    destination: "",
    product: initialFarm?.crop ?? "",
    days: "1",
  });
  const initialProvider = providers.find(({ id }) => id === providerId);
  const [selected, setSelected] = useState<CatalogueProvider | undefined>(
    initialProvider,
  );
  const [search, setSearch] = useState("");
  const [searched, setSearched] = useState(
    !requiringFarm || Boolean(initialProvider),
  );
  const [error, setError] = useState<string | undefined>(
    initialProvider || !providerId
      ? undefined
      : "This provider is no longer available.",
  );
  const [fieldError, setFieldError] = useState<PlanField>();
  const [saving, setSaving] = useState(false);
  const farm = farms.find(({ id }) => id === plan.farm);
  const amount = positiveNumber(plan.amount);
  const days = positiveNumber(plan.days);
  const date = plan.date.trim();
  const dateValid = isFarmDate(date) && date >= getLocalDateKey();
  const timeValid = /^([01]\d|2[0-3]):[0-5]\d$/.test(plan.time.trim());
  const query = search.trim().toLowerCase();
  const filtered = providers.filter(
    (provider) =>
      (!query ||
        `${provider.name} ${provider.location} ${provider.detail}`
          .toLowerCase()
          .includes(query)) &&
      (!requiringFarm || !amount || amount <= provider.capacity) &&
      (!dateValid || !requiringFarm || isProviderOpen(provider, date)),
  );
  const storageDaysValid =
    days !== null && Number.isInteger(days) && days <= 90;
  const freeCapacity =
    storage && selected && dateValid && storageDaysValid
      ? availableStorageCapacity(
          bookings,
          kind,
          selected.name,
          date,
          days,
          selected.capacity,
        )
      : undefined;
  const total =
    selected && amount && (!storage || days)
      ? Math.round(
          (kind === "transport"
            ? selected.rate
            : selected.rate * amount * (storage ? days! : 1)) * 100,
        ) / 100
      : undefined;

  function setValue(field: PlanField, value: string) {
    setPlan((current) => ({ ...current, [field]: value }));
    setFieldError(undefined);
    setError(undefined);
    if (requiringFarm && !selected) setSearched(false);
  }

  function selectFarm(id: string) {
    const selectedFarm = farms.find((entry) => entry.id === id);
    if (!selectedFarm) return;
    setPlan((current) => ({
      ...current,
      farm: id,
      amount: String(selectedFarm.acres),
      location: selectedFarm.location,
      product: selectedFarm.crop,
    }));
    setFieldError(undefined);
    setError(undefined);
    if (!selected) setSearched(false);
  }

  function invalid(field: PlanField, message: string) {
    setFieldError(field);
    setError(message);
    return false;
  }

  function validateTractor() {
    if (!plan.location.trim())
      return invalid("location", "Enter the farm location.");
    if (!amount) return invalid("amount", "Enter the number of acres.");
    if (farm && amount > farm.acres)
      return invalid(
        "amount",
        `This parcel has ${farm.acres} acres. Enter an area within it.`,
      );
    if (!dateValid)
      return invalid(
        "date",
        "Choose today or a future date in YYYY-MM-DD format.",
      );
    if (!timeValid)
      return invalid("time", "Enter a time in 24-hour HH:MM format.");
    return true;
  }

  function findTractors() {
    if (!validateTractor()) return;
    Keyboard.dismiss();
    setSearched(true);
    setError(undefined);
  }

  function pickProvider(provider: CatalogueProvider) {
    setSelected(provider);
    setError(undefined);
    setFieldError(undefined);
    Keyboard.dismiss();
  }

  function submit() {
    if (!selected || saving || !ready) return;
    if (requiringFarm && !validateTractor()) return;
    if (!dateValid)
      return invalid(
        "date",
        "Choose today or a future date in YYYY-MM-DD format.",
      );
    if (!isProviderOpen(selected, date))
      return invalid(
        "date",
        "This sample provider is closed on that date. Choose a different date.",
      );
    if (
      !amount ||
      amount > selected.capacity ||
      (kind === "machinery" && !Number.isInteger(amount))
    ) {
      return invalid(
        "amount",
        `Enter a quantity within the available ${capacityLabel(kind, selected.capacity)}.`,
      );
    }
    if (storage && (!days || !Number.isInteger(days) || days > 90))
      return invalid("days", "Choose a storage period from 1 to 90 days.");
    if (freeCapacity !== undefined && amount > freeCapacity)
      return invalid(
        "amount",
        "Reduce the quantity or choose dates with more available storage.",
      );
    if (storage && !plan.product.trim())
      return invalid("product", "Enter the produce type.");
    if (kind === "transport" && !plan.location.trim())
      return invalid("location", "Enter the pickup location.");
    if (kind === "transport" && !plan.destination.trim())
      return invalid("destination", "Enter the delivery destination.");
    if (!total || !Number.isFinite(total)) return;

    const details: Detail[] = [
      { label: "Provider location", value: selected.location },
    ];
    if (requiringFarm) {
      if (farm) details.push({ label: "Farm", value: farm.name });
      details.push(
        { label: "Activity", value: plan.activity },
        { label: "Acres", value: String(amount) },
        { label: "Time", value: plan.time.trim() },
      );
    }
    if (storage)
      details.push(
        { label: "Produce", value: plan.product.trim() },
        { label: "Capacity reserved", value: `${amount} t` },
        { label: "Storage period", value: `${days} days` },
      );
    if (kind === "machinery")
      details.push(
        { label: "Equipment", value: selected.detail },
        { label: "Rental period", value: `${amount} days` },
      );
    if (kind === "transport")
      details.push(
        { label: "Pickup", value: plan.location.trim() },
        { label: "Destination", value: plan.destination.trim() },
        { label: "Load", value: `${amount} t` },
      );

    Keyboard.dismiss();
    setSaving(true);
    try {
      const booking = createBooking({
        kind,
        provider: selected.name,
        date,
        title: catalogue.title,
        location: plan.location.trim() || selected.location,
        total,
        details,
      });
      router.push({
        pathname: "/(tabs)/booking/[section]",
        params: { section: "bookings", bookingId: booking.id },
      } as Href);
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Unable to save this booking.",
      );
    } finally {
      setSaving(false);
    }
  }

  const amountLabel =
    kind === "tractor"
      ? "Farm area (acres)"
      : kind === "machinery"
        ? "Rental days"
        : storage
          ? "Required quantity (tonnes)"
          : "Load quantity (tonnes)";
  const service = services.find(({ id }) => id === catalogue.serviceId);
  const fieldIssue = (field: PlanField) =>
    fieldError === field ? error : undefined;
  const showSearchResults = !requiringFarm || searched;

  return (
    <FarmReveal className="gap-2.5">
      <View className="flex-row items-center gap-2.5 overflow-hidden rounded-[13px] bg-[#143F3C] p-2.5">
        <View className="min-w-0 flex-1 gap-1">
          <Text className="text-[12px] font-semibold leading-[16px] text-[#F3D884]">
            Sample providers
          </Text>
          <Text className="text-[13px] leading-[18px] text-[#F5F9F5]">
            {catalogue.summary}
          </Text>
        </View>
        {service?.image ? (
          <View className="h-[50px] w-[68px] shrink-0 overflow-hidden rounded-[8px]">
            <Image
              source={service.image}
              accessible={false}
              contentFit="cover"
              style={StyleSheet.absoluteFill}
            />
          </View>
        ) : null}
      </View>

      {!selected && requiringFarm ? (
        <View className={panel}>
          <Text accessibilityRole="header" className={label}>
            Plan tractor work
          </Text>
          {farms.length ? (
            <View className="gap-1">
              <Text className={muted}>Registered farm</Text>
              <View
                accessibilityRole="radiogroup"
                accessibilityLabel="Registered farm"
                className="flex-row flex-wrap gap-1.5"
              >
                {farms.map((entry) => (
                  <Choice
                    key={entry.id}
                    title={entry.name}
                    selected={plan.farm === entry.id}
                    onPress={() => selectFarm(entry.id)}
                  />
                ))}
              </View>
            </View>
          ) : null}
          <AppInput
            label="Farm location"
            value={plan.location}
            onChangeText={(value) => setValue("location", value)}
            error={fieldIssue("location")}
            maxLength={120}
          />
          <View className="gap-1">
            <Text className={muted}>Farming activity</Text>
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel="Farming activity"
              className="flex-row flex-wrap gap-1.5"
            >
              {activities.map((activity) => (
                <Choice
                  key={activity}
                  title={activity}
                  selected={plan.activity === activity}
                  onPress={() => setValue("activity", activity)}
                />
              ))}
            </View>
          </View>
          <AppInput
            label={amountLabel}
            value={plan.amount}
            onChangeText={(value) => setValue("amount", value)}
            inputMode="decimal"
            error={fieldIssue("amount")}
            maxLength={10}
          />
          <AppInput
            label="Date (YYYY-MM-DD)"
            value={plan.date}
            onChangeText={(value) => setValue("date", value)}
            error={fieldIssue("date")}
            maxLength={10}
          />
          <AppInput
            label="Time (24-hour HH:MM)"
            value={plan.time}
            onChangeText={(value) => setValue("time", value)}
            error={fieldIssue("time")}
            maxLength={5}
          />
          <Action title="Search nearby tractors" onPress={findTractors} />
        </View>
      ) : null}

      {!selected && showSearchResults ? (
        <View className="gap-2">
          <AppInput
            label={
              storage
                ? "Search facilities"
                : kind === "transport"
                  ? "Search vehicles"
                  : "Search providers"
            }
            placeholder="Provider, equipment or location"
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
            onSubmitEditing={Keyboard.dismiss}
          />
          <Text accessibilityRole="header" className={label}>
            {requiringFarm
              ? "Compare tractors"
              : kind === "transport"
                ? "Available vehicles"
                : storage
                  ? "Storage facilities"
                  : "Available machinery"}
          </Text>
          <Text className={muted}>
            {requiringFarm
              ? "Sample options open on your selected date with enough acreage capacity."
              : "Sample rates and capacity. Check your booking date after selecting a provider."}
          </Text>
          {filtered.length ? (
            <View className="overflow-hidden rounded-[13px] border border-[#D8E2DE] bg-[#FFFDFA]">
              {filtered.map((provider) => (
                <FarmPressable
                  key={provider.id}
                  accessibilityRole="button"
                  accessibilityHint="Open provider details"
                  onPress={() => pickProvider(provider)}
                  className="min-h-[55px] flex-row items-center gap-2 border-b border-[#DCE4E1] px-2.5 py-1.5 active:bg-[#E6F0EF]"
                >
                  <View className="h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] bg-[#DDEDEA]">
                    <FarmIcon name={catalogue.icon} size={16} color="#24534D" />
                  </View>
                  <View className="min-w-0 flex-1">
                    <Text className={label}>{provider.name}</Text>
                    <Text className={muted}>
                      {provider.location} · {provider.detail}
                    </Text>
                  </View>
                  <Text className="max-w-[30%] text-right text-[12px] font-semibold leading-[16px] text-[#234E47]">
                    {currency.format(provider.rate)}/{catalogue.unit}
                  </Text>
                </FarmPressable>
              ))}
            </View>
          ) : (
            <View className={panel}>
              <Text className={label}>No matching providers</Text>
              <Text className={muted}>
                Try a different location or change your requested date and area.
              </Text>
            </View>
          )}
        </View>
      ) : null}

      {selected ? (
        <View className="gap-2">
          <View className="gap-1 rounded-[13px] bg-[#DDEDEA] px-2.5 py-1.5">
            <View className="flex-row flex-wrap items-center justify-between gap-1">
              <Text
                accessibilityRole="header"
                className="min-w-[130px] grow text-[15px] font-semibold text-[#1A3D37]"
              >
                {selected.name}
              </Text>
              <FarmPressable
                accessibilityRole="button"
                onPress={() => {
                  setSelected(undefined);
                  setError(undefined);
                  setFieldError(undefined);
                }}
                className={control}
              >
                <Text className={label}>Change provider</Text>
              </FarmPressable>
            </View>
            <Text className={muted}>
              {selected.location} · {selected.detail}
            </Text>
            <Text className={muted}>
              {currency.format(selected.rate)}/{catalogue.unit} · Capacity up to{" "}
              {capacityLabel(kind, selected.capacity)}
            </Text>
          </View>
          <View className={panel}>
            <Text accessibilityRole="header" className={label}>
              Booking details
            </Text>
            {requiringFarm && searched ? (
              <>
                {farm ? (
                  <Text className={muted}>
                    {farm.name} · {plan.location}
                  </Text>
                ) : (
                  <Text className={muted}>{plan.location}</Text>
                )}
                <Text className={muted}>
                  {plan.activity} · {plan.amount} acres · {plan.date} at{" "}
                  {plan.time}
                </Text>
                <FarmPressable
                  accessibilityRole="button"
                  onPress={() => {
                    setSelected(undefined);
                    setSearched(false);
                  }}
                  className={control + " self-start bg-[#E6EFEC]"}
                >
                  <Text className={label}>Edit work details</Text>
                </FarmPressable>
              </>
            ) : (
              <>
                {requiringFarm || kind === "transport" ? (
                  <AppInput
                    label={requiringFarm ? "Farm location" : "Pickup location"}
                    value={plan.location}
                    onChangeText={(value) => setValue("location", value)}
                    error={fieldIssue("location")}
                    maxLength={120}
                  />
                ) : null}
                {kind === "transport" ? (
                  <AppInput
                    label="Destination"
                    value={plan.destination}
                    onChangeText={(value) => setValue("destination", value)}
                    error={fieldIssue("destination")}
                    maxLength={120}
                  />
                ) : null}
                {storage ? (
                  <AppInput
                    label="Produce type"
                    value={plan.product}
                    onChangeText={(value) => setValue("product", value)}
                    error={fieldIssue("product")}
                    maxLength={60}
                  />
                ) : null}
                <AppInput
                  label={amountLabel}
                  value={plan.amount}
                  onChangeText={(value) => setValue("amount", value)}
                  inputMode="decimal"
                  error={fieldIssue("amount")}
                  maxLength={10}
                />
                {storage ? (
                  <AppInput
                    label="Storage duration (days)"
                    value={plan.days}
                    onChangeText={(value) => setValue("days", value)}
                    inputMode="numeric"
                    error={fieldIssue("days")}
                    maxLength={2}
                  />
                ) : null}
                <AppInput
                  label="Date (YYYY-MM-DD)"
                  value={plan.date}
                  onChangeText={(value) => setValue("date", value)}
                  error={fieldIssue("date")}
                  maxLength={10}
                />
                {requiringFarm ? (
                  <AppInput
                    label="Time (24-hour HH:MM)"
                    value={plan.time}
                    onChangeText={(value) => setValue("time", value)}
                    error={fieldIssue("time")}
                    maxLength={5}
                  />
                ) : null}
              </>
            )}
            {dateValid ? (
              <Text accessibilityLiveRegion="polite" className={muted}>
                {isProviderOpen(selected, date)
                  ? "Sample availability on the selected date."
                  : "Closed on the selected date."}
              </Text>
            ) : null}
            {freeCapacity !== undefined ? (
              <Text className={muted}>
                {freeCapacity} t available for these dates on this device
              </Text>
            ) : null}
            {total !== undefined ? (
              <View className="flex-row flex-wrap items-center justify-between gap-1 rounded-[8px] bg-[#F7EDCE] px-2 py-1.5">
                <Text className={label}>Estimated total</Text>
                <Text className="text-[15px] font-semibold tabular-nums text-[#3F3420]">
                  {currency.format(total)}
                </Text>
              </View>
            ) : null}
            <Text className={muted}>
              This is a local demo reservation. No provider is contacted and no
              charge is made.
            </Text>
            <Action
              title={catalogue.primaryAction}
              onPress={submit}
              disabled={saving || !ready}
            />
          </View>
        </View>
      ) : null}

      {error ? (
        <Text
          accessibilityRole="alert"
          className="rounded-[8px] bg-[#F8E6D5] px-2 py-1.5 text-[12px] leading-[17px] text-[#773A28]"
        >
          {error}
        </Text>
      ) : null}
      {storageError ? (
        <Text accessibilityRole="alert" className={muted}>
          {storageError}
        </Text>
      ) : null}
    </FarmReveal>
  );
}

function Choice({
  title,
  selected,
  onPress,
}: {
  title: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <FarmPressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      className={control + " max-w-full"}
    >
      <Text
        className="rounded-[8px] px-2 py-1 text-[12px] leading-[16px]"
        style={{
          backgroundColor: selected ? "#1C4B43" : "#E5EFED",
          color: selected ? "#F6FBF5" : "#204640",
        }}
      >
        {title}
      </Text>
    </FarmPressable>
  );
}

function Action({
  title,
  onPress,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <FarmPressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={control + " flex-row gap-1.5 bg-[#194A42] disabled:opacity-50"}
    >
      <Text className="shrink text-center text-[13px] font-semibold leading-[18px] text-[#F8FBF4]">
        {title}
      </Text>
      <FarmIcon name="forward" size={15} color="#F3D884" />
    </FarmPressable>
  );
}

function FarmInputs() {
  const service = services.find(({ id }) => id === "Supplies");

  return (
    <FarmReveal className="gap-2.5">
      {service?.image ? (
        <View className="h-[82px] overflow-hidden rounded-[13px] bg-[#DDEDEA]">
          <Image
            source={service.image}
            contentFit="cover"
            accessible={false}
            style={StyleSheet.absoluteFill}
          />
        </View>
      ) : null}
      <View className={panel}>
        <Text accessibilityRole="header" className={label}>
          Seeds and fertilizers
        </Text>
        <Text className={muted}>
          Compare seed lots and soil inputs in the Market supply catalogue.
        </Text>
        <Action
          title="Explore Market supplies"
          onPress={() =>
            router.navigate({
              pathname: "/(tabs)/trade/[section]",
              params: { section: "supplies" },
            } as Href)
          }
        />
      </View>
    </FarmReveal>
  );
}
