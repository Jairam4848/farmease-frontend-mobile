import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { Keyboard, StyleSheet, Text, View } from "react-native";

import { AppInput } from "@/components/ui/AppInput";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import { FarmReveal } from "@/features/dashboard/components/FarmMotion";
import { getLocalDateKey } from "@/features/dashboard/task-schedule";
import { formatRupees, positiveNumber } from "@/features/dashboard/theme";
import { isFarmDate } from "@/features/farm/farm-model";
import {
  buyerChannels,
  buyerSamples,
  type TradeBuyerRecord,
} from "./buyer-samples";
import { useMarketTrade } from "./trade-store";
import {
  openTradePage,
  tonnes,
  TradeAction,
  tradeBody,
  tradeCard,
  TradeEmpty,
  TradeFeedback,
  tradeMuted,
  TradeRow,
  tradeTitle,
} from "./TradeViewUI";

export function TradeBuyers({
  section,
  buyerId,
}: {
  section: string;
  buyerId?: string;
}) {
  const { ready, storageError, offers, verifiedBuyerIds } = useMarketTrade();
  if (!ready) {
    return (
      <TradeEmpty
        title={storageError ? "Market records unavailable" : "Loading Market"}
        detail={storageError ?? "Opening the records saved on this device."}
      />
    );
  }
  if (section === "booking") return <AdvanceBookings />;
  if (section === "verification")
    return <BuyerVerification buyerId={buyerId} />;
  if (buyerId) {
    const buyer = buyerSamples.find((record) => record.id === buyerId);
    return buyer ? (
      <BuyerDetails key={buyer.id} buyer={buyer} />
    ) : (
      <TradeEmpty
        title="Buyer unavailable"
        detail="Return to the buyer requests list to choose a sample buyer."
      />
    );
  }

  const bulk = section === "bulk";
  const requests = buyerSamples.filter(
    (buyer) =>
      section === "buyers" ||
      (bulk ? buyer.channel === "wholesale" : buyer.channel === section),
  );
  const maizeQuotes = requests
    .filter((buyer) => buyer.crop === "Maize")
    .sort((a, b) => b.unitPrice - a.unitPrice);
  const relevantOffers = offers.filter((offer) =>
    requests.some((record) => record.id === offer.buyerId),
  );

  return (
    <FarmReveal className="gap-2.5">
      {bulk ? (
        <View className="gap-2.5 rounded-[15px] bg-[#173F34] p-3">
          <Text className="text-[18px] font-semibold text-[#F8F5E8]">
            Trade by the tonne
          </Text>
          <Text className="text-[12px] leading-[17px] text-[#E0E9D3]">
            Compare sample wholesale requests and negotiate a price for your
            harvest.
          </Text>
          <TradeAction
            secondary
            title="Create bulk listing"
            icon="plus"
            onPress={() =>
              router.navigate({
                pathname: "/(tabs)/market",
                params: { create: "1", bulk: "1" },
              })
            }
          />
        </View>
      ) : (
        <Text className={tradeBody}>
          Sample buyer requests. Offers and deals you record stay on this
          device.
        </Text>
      )}
      {section === "buyers" && (
        <View className="gap-1.5">
          <Text accessibilityRole="header" className={tradeTitle}>
            Buyer channels
          </Text>
          <View className="overflow-hidden rounded-[13px] border border-[#E1E1CE] bg-farm-surface">
            {(["apartments", "hospitality", "supermarkets"] as const).map(
              (channel) => (
                <TradeRow
                  key={channel}
                  title={buyerChannels[channel].label + " orders"}
                  detail={
                    requests.filter((buyer) => buyer.channel === channel)
                      .length + " sample requests"
                  }
                  icon={buyerChannels[channel].icon}
                  onPress={() => openTradePage(channel)}
                />
              ),
            )}
          </View>
        </View>
      )}
      {bulk && (
        <View className="gap-2">
          <Text accessibilityRole="header" className={tradeTitle}>
            Compare maize quotes
          </Text>
          <View className="overflow-hidden rounded-[13px] border border-[#DED9B9] bg-[#F5F0DA]">
            {maizeQuotes.map((buyer) => (
              <TradeRow
                key={buyer.id}
                title={buyer.name}
                detail={`${tonnes.format(buyer.quantity)} t · ${buyer.area}`}
                icon="trend"
                aside={
                  <Text className="max-w-[38%] text-right text-[12px] font-semibold text-farm-forest">
                    {formatRupees(buyer.unitPrice)}/t
                  </Text>
                }
                onPress={() => openTradePage(section, { buyerId: buyer.id })}
              />
            ))}
          </View>
          <TradeAction
            title="Browse wholesale buyers"
            icon="storage"
            secondary
            onPress={() => openTradePage("wholesale")}
          />
        </View>
      )}
      <View className="gap-1.5">
        <Text accessibilityRole="header" className={tradeTitle}>
          {bulk ? "Bulk purchase requests" : "Open requests"}
        </Text>
        <View className="overflow-hidden rounded-[13px] border border-[#E1E1CE] bg-farm-surface">
          {requests.map((buyer) => (
            <TradeRow
              key={buyer.id}
              icon={buyerChannels[buyer.channel].icon}
              title={buyer.crop}
              detail={`${buyer.name} · ${tonnes.format(buyer.quantity)} t`}
              aside={
                verifiedBuyerIds.includes(buyer.id) ? (
                  <FarmIcon name="shield" size={16} color="#345B42" />
                ) : undefined
              }
              onPress={() => openTradePage(section, { buyerId: buyer.id })}
            />
          ))}
        </View>
      </View>
      {relevantOffers.length > 0 && (
        <View className="gap-1.5">
          <Text accessibilityRole="header" className={tradeTitle}>
            Your offers
          </Text>
          <View className="overflow-hidden rounded-[13px] border border-[#E1E1CE] bg-farm-surface">
            {relevantOffers.map((offer) => {
              const buyer = requests.find(
                (record) => record.id === offer.buyerId,
              );
              return (
                <TradeRow
                  key={offer.id}
                  title={buyer?.name ?? offer.title}
                  detail={`${tonnes.format(offer.quantity)} t · ${formatRupees(offer.unitPrice)}/t · ${offer.orderId ? "Deal confirmed" : "Offer saved"}`}
                  icon="clipboard"
                  onPress={() =>
                    openTradePage(section, { buyerId: offer.buyerId })
                  }
                />
              );
            })}
          </View>
        </View>
      )}
    </FarmReveal>
  );
}

function BuyerDetails({ buyer }: { buyer: TradeBuyerRecord }) {
  const { offers, addOffer, updateOffer, confirmOffer, verifiedBuyerIds } =
    useMarketTrade();
  const offer = offers.find((record) => record.buyerId === buyer.id);
  const [editing, setEditing] = useState(false);
  const [quantity, setQuantity] = useState(
    String(offer?.quantity ?? buyer.quantity),
  );
  const [price, setPrice] = useState(
    String(offer?.unitPrice ?? buyer.unitPrice),
  );
  const [note, setNote] = useState(offer?.note ?? "");
  const [error, setError] = useState<string | null>(null);

  function startEditing() {
    setQuantity(String(offer?.quantity ?? buyer.quantity));
    setPrice(String(offer?.unitPrice ?? buyer.unitPrice));
    setNote(offer?.note ?? "");
    setError(null);
    setEditing(true);
  }

  function saveOffer() {
    setError(null);
    const tonnesOffered = positiveNumber(quantity);
    const rate = positiveNumber(price);
    if (
      tonnesOffered === null ||
      rate === null ||
      !Number.isFinite(tonnesOffered * rate)
    ) {
      setError(
        "Enter a positive quantity and price with up to two decimal places.",
      );
      return;
    }
    try {
      const terms = {
        quantity: tonnesOffered,
        unitPrice: rate,
        note: note.trim() || undefined,
      };
      if (offer) {
        if (!updateOffer(offer.id, terms))
          throw new Error("This offer can no longer be changed.");
      } else {
        addOffer({
          buyerId: buyer.id,
          title: buyer.crop,
          unit: "tonne",
          ...terms,
        });
      }
      Keyboard.dismiss();
      setEditing(false);
    } catch (failure) {
      setError(
        failure instanceof Error ? failure.message : "Couldn't save the offer.",
      );
    }
  }

  function confirmDeal() {
    if (!offer) return;
    setError(null);
    try {
      const order = confirmOffer(offer.id, {
        title: buyer.crop,
        party: buyer.name,
        channel: buyerChannels[buyer.channel].label,
        quantity: offer.quantity,
        unitPrice: offer.unitPrice,
        unit: offer.unit,
        direction: "sale",
        method: buyer.delivery,
      });
      openTradePage("orders", { orderId: order.id });
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Couldn't confirm this demo deal.",
      );
    }
  }

  return (
    <FarmReveal className="gap-2.5">
      <View className="flex-row items-center gap-3 rounded-[15px] bg-[#EAEEDB] p-3">
        <View className="relative h-[62px] w-[62px] shrink-0 overflow-hidden rounded-[10px]">
          <Image
            source={buyer.photo}
            contentFit="cover"
            accessible={false}
            style={StyleSheet.absoluteFill}
          />
        </View>
        <View className="min-w-0 flex-1 gap-0.5">
          <Text className="text-[19px] font-semibold text-farm-forest">
            {buyer.crop}
          </Text>
          <Text className={tradeTitle}>{buyer.name}</Text>
          <Text className={tradeMuted}>{buyer.area} · Sample request</Text>
        </View>
      </View>
      <View className={tradeCard}>
        <Text className={tradeTitle}>
          {tonnes.format(buyer.quantity)} t wanted ·{" "}
          {formatRupees(buyer.unitPrice)}/t target
        </Text>
        <Text className={tradeBody}>{buyer.terms}</Text>
        <Text className={tradeMuted}>{buyer.delivery}</Text>
        <TradeAction
          title={
            verifiedBuyerIds.includes(buyer.id)
              ? "View sample buyer review"
              : "Review buyer verification"
          }
          icon="shield"
          secondary
          onPress={() => openTradePage("verification", { buyerId: buyer.id })}
        />
      </View>
      {offer && !editing && (
        <View className="gap-2 rounded-[13px] border border-[#D7E3DF] bg-[#EBF1EC] p-3">
          <Text accessibilityRole="header" className={tradeTitle}>
            Saved offer
          </Text>
          <Text className={tradeBody}>
            {tonnes.format(offer.quantity)} t · {formatRupees(offer.unitPrice)}
            /t · {formatRupees(offer.quantity * offer.unitPrice)} total
          </Text>
          {!!offer.note && <Text className={tradeMuted}>{offer.note}</Text>}
          {offer.orderId && (
            <Text className={tradeMuted}>
              This offer is linked to a demo order.
            </Text>
          )}
        </View>
      )}
      {editing ? (
        <View className={tradeCard}>
          <Text accessibilityRole="header" className={tradeTitle}>
            {offer ? "Negotiate price" : "Submit offer"}
          </Text>
          <AppInput
            label="Quantity in tonnes"
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="decimal-pad"
            maxLength={12}
          />
          <AppInput
            label="Price per tonne (₹)"
            value={price}
            onChangeText={setPrice}
            keyboardType="decimal-pad"
            maxLength={12}
          />
          <AppInput
            label="Offer note (optional)"
            placeholder="Grade or delivery terms"
            value={note}
            onChangeText={setNote}
            maxLength={180}
          />
          <TradeFeedback message={error} />
          <TradeAction
            title={offer ? "Save negotiated offer" : "Save demo offer"}
            icon="check"
            onPress={saveOffer}
          />
          <TradeAction
            title="Cancel editing"
            secondary
            onPress={() => {
              setEditing(false);
              setError(null);
            }}
          />
        </View>
      ) : (
        <>
          <TradeFeedback message={error} />
          {!offer?.orderId && (
            <TradeAction
              title={offer ? "Negotiate price" : "Submit offer"}
              icon="clipboard"
              secondary={!!offer}
              onPress={startEditing}
            />
          )}
          {offer && (
            <TradeAction
              title={offer.orderId ? "Open order" : "Confirm demo deal"}
              icon="check"
              onPress={confirmDeal}
            />
          )}
        </>
      )}
    </FarmReveal>
  );
}

function BuyerVerification({ buyerId }: { buyerId?: string }) {
  const { verifiedBuyerIds, verifyBuyer } = useMarketTrade();
  const buyer = buyerSamples.find((record) => record.id === buyerId);
  if (!buyer) {
    return (
      <FarmReveal className="gap-2">
        <Text className={tradeBody}>
          Review sample buyer records before recording a deal.
        </Text>
        <View className="overflow-hidden rounded-[13px] border border-[#E1E1CE] bg-farm-surface">
          {buyerSamples.map((record) => (
            <TradeRow
              key={record.id}
              icon="shield"
              title={record.name}
              detail={
                verifiedBuyerIds.includes(record.id)
                  ? "Sample reviewed"
                  : "Review needed"
              }
              onPress={() =>
                openTradePage("verification", { buyerId: record.id })
              }
            />
          ))}
        </View>
      </FarmReveal>
    );
  }

  const reviewed = verifiedBuyerIds.includes(buyer.id);
  return (
    <FarmReveal className="gap-2.5">
      <View className={tradeCard}>
        <Text accessibilityRole="header" className={tradeTitle}>
          {buyer.name}
        </Text>
        <Text className={tradeMuted}>
          {buyerChannels[buyer.channel].label} · {buyer.area}
        </Text>
        <Text className={tradeBody}>{buyer.review}</Text>
        <Text className="self-start rounded-[8px] bg-[#EAEEDB] px-2 py-1 text-[12px] text-farm-forest">
          {reviewed ? "Sample reviewed" : "Review needed"}
        </Text>
      </View>
      <Text className={tradeMuted}>
        This exercise records your review of a sample record. Buyer identity
        checks require a live service.
      </Text>
      {!reviewed && (
        <TradeAction
          title="Mark sample as reviewed"
          icon="check"
          onPress={() => verifyBuyer(buyer.id)}
        />
      )}
      <TradeAction
        title="Open buyer request"
        secondary
        onPress={() => openTradePage("buyers", { buyerId: buyer.id })}
      />
    </FarmReveal>
  );
}

function AdvanceBookings() {
  const { bookings, addBooking } = useMarketTrade();
  const [crop, setCrop] = useState("");
  const [quantity, setQuantity] = useState("");
  const [availability, setAvailability] = useState("");
  const [area, setArea] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit() {
    const amount = positiveNumber(quantity);
    const date = availability.trim();
    if (crop.trim().length < 2 || amount === null || area.trim().length < 2) {
      setError("Enter a crop, positive quantity, and selling area.");
      return;
    }
    if (!isFarmDate(date) || date < getLocalDateKey()) {
      setError("Enter today or a future date in YYYY-MM-DD format.");
      return;
    }
    try {
      addBooking({
        crop: crop.trim(),
        quantity: amount,
        availability: date,
        area: area.trim(),
      });
      Keyboard.dismiss();
      setCrop("");
      setQuantity("");
      setAvailability("");
      setArea("");
      setError(null);
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Couldn't save the booking.",
      );
    }
  }

  return (
    <FarmReveal className="gap-2.5">
      <View className="gap-1 rounded-[13px] bg-[#F4E8CA] p-3">
        <Text accessibilityRole="header" className={tradeTitle}>
          Plan your next harvest
        </Text>
        <Text className={tradeBody}>
          Save an advance booking draft with its expected availability.
        </Text>
      </View>
      <View className={tradeCard}>
        <AppInput
          label="Crop"
          value={crop}
          onChangeText={setCrop}
          placeholder="e.g. Maize"
          maxLength={70}
        />
        <AppInput
          label="Quantity in tonnes"
          value={quantity}
          onChangeText={setQuantity}
          keyboardType="decimal-pad"
          maxLength={12}
        />
        <AppInput
          label="Expected availability"
          value={availability}
          onChangeText={setAvailability}
          placeholder="YYYY-MM-DD"
          maxLength={10}
        />
        <AppInput
          label="Selling area"
          value={area}
          onChangeText={setArea}
          placeholder="Village or district"
          maxLength={100}
        />
        <TradeFeedback message={error} />
        <TradeAction
          title="Save advance booking"
          icon="plus"
          onPress={submit}
        />
      </View>
      {bookings.length > 0 && (
        <View className="gap-1.5">
          <Text accessibilityRole="header" className={tradeTitle}>
            Saved bookings
          </Text>
          {bookings.map((booking) => (
            <View key={booking.id} className={tradeCard}>
              <Text className={tradeTitle}>
                {booking.crop} · {tonnes.format(booking.quantity)} t
              </Text>
              <Text className={tradeMuted}>
                {booking.area} · {booking.availability} · Saved locally
              </Text>
            </View>
          ))}
        </View>
      )}
    </FarmReveal>
  );
}
