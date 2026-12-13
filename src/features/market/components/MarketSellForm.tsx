import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useRef, useState } from "react";
import {
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { FarmInput } from "@/features/dashboard/components/DashboardUI";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { type Listing } from "@/features/dashboard/demo-store";
import { getLocalDateKey } from "@/features/dashboard/task-schedule";
import { positiveNumber } from "@/features/dashboard/theme";
import { isFarmDate } from "@/features/farm/farm-model";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";

import { marketCategories } from "../market-content";
import { CategoryChips } from "./MarketPanels";

const methods = ["Pickup", "Delivery"] as const;
const photoLimit = 360_000;

export function MarketSellForm({
  bulk,
  initialCategory,
  onPublish,
}: {
  bulk: boolean;
  initialCategory: string;
  onPublish: (listing: Omit<Listing, "id">) => Promise<void>;
}) {
  const { account } = useOnboardingFlow();
  const { width, fontScale } = useWindowDimensions();
  const [name, setName] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("");
  const [price, setPrice] = useState("");
  const [minimum, setMinimum] = useState("");
  const [sellingArea, setSellingArea] = useState(
    account?.parcels[0]?.location ?? "",
  );
  const [deliveryMethod, setDeliveryMethod] =
    useState<(typeof methods)[number]>("Pickup");
  const [grade, setGrade] = useState("");
  const [availableDate, setAvailableDate] = useState("");
  const [photo, setPhoto] = useState<string>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const crops = [
    ...new Set([
      ...(account?.parcels.map((parcel) => parcel.crop) ?? []),
      ...(account?.farmCrops?.map((crop) => crop.name) ?? []),
    ]),
  ]
    .filter((crop) => crop.toLowerCase() !== "fallow")
    .slice(0, 8);
  const compact = width < 360 || fontScale > 1.25;

  async function pickPhoto() {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: Platform.OS !== "web",
        aspect: [4, 3],
        quality: 0.5,
        base64: true,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (!asset?.base64 || asset.base64.length > photoLimit) {
        setError(
          "Choose a smaller photo, about 260 KB or less after compression.",
        );
        return;
      }
      const mimeType =
        Platform.OS === "web" && asset.mimeType?.startsWith("image/")
          ? asset.mimeType
          : "image/jpeg";
      setPhoto("data:" + mimeType + ";base64," + asset.base64);
    } catch {
      setError(
        "Couldn't open the photo library. You can publish without a photo.",
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  async function publish() {
    if (pending.current) return;
    const total = positiveNumber(quantity);
    const asking = positiveNumber(price);
    const minimumQuantity = positiveNumber(minimum);
    const date = availableDate.trim();
    if (
      name.trim().length < 2 ||
      description.trim().length < 2 ||
      !sellingArea.trim() ||
      total === null ||
      asking === null ||
      minimumQuantity === null ||
      minimumQuantity > total
    ) {
      setError(
        "Enter product details, selling area, positive quantity and price, and a minimum order within the available quantity.",
      );
      return;
    }
    if (
      bulk &&
      (!grade.trim() || !isFarmDate(date) || date < getLocalDateKey())
    ) {
      setError(
        "Add the quality grade and enter today or a later date as YYYY-MM-DD.",
      );
      return;
    }

    pending.current = true;
    setBusy(true);
    setError("");
    Keyboard.dismiss();
    try {
      await onPublish({
        name: name.trim(),
        category,
        description: description.trim(),
        quantity: total,
        price: bulk ? asking / 10 : asking,
        minimumQuantity,
        deliveryMethod,
        sellingArea: sellingArea.trim(),
        imageUri: photo,
        bulk,
        ...(bulk ? { grade: grade.trim(), availableDate: date } : {}),
      });
    } catch {
      setError(
        "Couldn't save this listing on this device. Free some storage or try again.",
      );
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <FarmReveal className="gap-2.5">
      <Text className="text-[12px] leading-[17px] text-farm-muted">
        {bulk
          ? "Offer a harvest lot by the tonne."
          : "List produce for pickup or direct delivery."}{" "}
        Saved on this device.
      </Text>
      {crops.length > 0 && (
        <View className="gap-1">
          <Text className="text-[13px] font-medium text-farm-ink">
            Choose a crop from My Farm
          </Text>
          <CategoryChips
            categories={crops}
            selected={name}
            onSelect={setName}
          />
        </View>
      )}
      <FarmInput
        label="Product name"
        value={name}
        onChangeText={setName}
        maxLength={80}
        editable={!busy}
        placeholder="e.g. Maize"
      />
      <View className="gap-1">
        <Text className="text-[13px] font-medium text-farm-ink">Category</Text>
        <CategoryChips
          categories={marketCategories}
          selected={category}
          onSelect={setCategory}
        />
      </View>
      <FarmInput
        label="Product details"
        value={description}
        onChangeText={setDescription}
        maxLength={250}
        editable={!busy}
        placeholder="Variety, condition or packaging"
      />
      <View className="flex-row items-center gap-2 rounded-[11px] bg-farm-sage px-2">
        {photo && (
          <View className="relative h-9 w-11 overflow-hidden rounded-md">
            <Image
              source={{ uri: photo }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              accessibilityLabel="Selected produce photo"
            />
          </View>
        )}
        <FarmPressable
          accessibilityRole="button"
          disabled={busy}
          onPress={() => void pickPhoto()}
          className="min-h-[44px] min-w-0 flex-1 flex-row items-center gap-2"
        >
          <FarmIcon name="camera" size={15} color="#244438" />
          <Text className="shrink text-[13px] font-medium text-farm-forest">
            {photo ? "Change photo" : "Attach product photo"}
          </Text>
        </FarmPressable>
        {photo && (
          <FarmPressable
            accessibilityRole="button"
            accessibilityLabel="Remove photo"
            disabled={busy}
            onPress={() => setPhoto(undefined)}
            className="min-h-[44px] min-w-[44px] items-center justify-center"
          >
            <FarmIcon name="close" size={17} color="#244438" />
          </FarmPressable>
        )}
      </View>
      <View
        className={compact ? "gap-2" : "flex-row flex-wrap items-start gap-2"}
      >
        <View className={compact ? undefined : "min-w-0 flex-1"}>
          <FarmInput
            label="Available tonnes"
            value={quantity}
            onChangeText={setQuantity}
            maxLength={12}
            keyboardType="decimal-pad"
            editable={!busy}
            placeholder="e.g. 12"
          />
        </View>
        <View className={compact ? undefined : "min-w-0 flex-1"}>
          <FarmInput
            label={bulk ? "Price (₹ per tonne)" : "Price (₹ per quintal)"}
            value={price}
            onChangeText={setPrice}
            maxLength={12}
            keyboardType="decimal-pad"
            editable={!busy}
            placeholder={bulk ? "e.g. 22400" : "e.g. 2240"}
          />
        </View>
      </View>
      <FarmInput
        label="Minimum order (tonnes)"
        value={minimum}
        onChangeText={setMinimum}
        maxLength={12}
        keyboardType="decimal-pad"
        editable={!busy}
        placeholder="e.g. 0.5"
      />
      {bulk && (
        <>
          <FarmInput
            label="Quality or grade"
            value={grade}
            onChangeText={setGrade}
            maxLength={40}
            editable={!busy}
            placeholder="e.g. Grade A"
          />
          <FarmInput
            label="Expected availability"
            value={availableDate}
            onChangeText={setAvailableDate}
            maxLength={10}
            editable={!busy}
            placeholder="YYYY-MM-DD"
            autoCapitalize="none"
          />
        </>
      )}
      <View className="gap-1">
        <Text className="text-[13px] font-medium text-farm-ink">
          Delivery method
        </Text>
        <CategoryChips
          categories={methods}
          selected={deliveryMethod}
          onSelect={(method) =>
            setDeliveryMethod(method === "Delivery" ? "Delivery" : "Pickup")
          }
        />
      </View>
      <FarmInput
        label="Selling area"
        value={sellingArea}
        onChangeText={setSellingArea}
        maxLength={100}
        editable={!busy}
        placeholder="Village, town or district"
      />
      {error && (
        <Text
          accessibilityRole="alert"
          className="text-[12px] leading-[17px] text-[#96332C]"
        >
          {error}
        </Text>
      )}
      <FarmPressable
        accessibilityRole="button"
        accessibilityState={{ disabled: busy, busy }}
        disabled={busy}
        onPress={() => void publish()}
        className="min-h-[44px] flex-row items-center justify-between rounded-[10px] bg-[#183D31] px-3 py-2 disabled:opacity-50"
      >
        <Text className="text-[13px] font-semibold text-farm-surface">
          {busy
            ? "Please wait…"
            : bulk
              ? "Publish bulk listing"
              : "Publish listing"}
        </Text>
        <FarmIcon name="forward" size={16} color="#E5EC99" />
      </FarmPressable>
    </FarmReveal>
  );
}
