export const orderStatuses = [
  "pending",
  "accepted",
  "prepared",
  "arranged",
  "picked-up",
  "out-for-delivery",
  "received",
  "settled",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof orderStatuses)[number];

export type MarketOrderDraft = {
  title: string;
  party: string;
  channel: string;
  quantity: number;
  unitPrice: number;
  unit: string;
  direction: "sale" | "purchase";
  method?: string;
};

export type MarketOrder = MarketOrderDraft & {
  id: string;
  status: OrderStatus;
  createdAt: number;
  updatedAt: number;
  history: { status: OrderStatus; at: number }[];
};

export type MarketOffer = {
  id: string;
  buyerId: string;
  title: string;
  quantity: number;
  unitPrice: number;
  unit: string;
  note?: string;
  createdAt: number;
  orderId?: string;
};

export type MarketBooking = {
  id: string;
  crop: string;
  quantity: number;
  availability: string;
  area: string;
  createdAt: number;
};

export type OrderTerms = Pick<
  MarketOrderDraft,
  "quantity" | "unitPrice" | "method"
>;
export type OfferDraft = Omit<MarketOffer, "id" | "createdAt" | "orderId">;
export type OfferTerms = Pick<MarketOffer, "quantity" | "unitPrice" | "note">;
export type BookingDraft = Omit<MarketBooking, "id" | "createdAt">;

export type TradeSnapshot = {
  version: 1;
  orders: MarketOrder[];
  offers: MarketOffer[];
  bookings: MarketBooking[];
  verifiedBuyerIds: string[];
};

export const initialTrade: TradeSnapshot = {
  version: 1,
  orders: [],
  offers: [],
  bookings: [],
  verifiedBuyerIds: [],
};

function positive(value: number) {
  return Number.isFinite(value) && value > 0;
}

function text(value: string) {
  return typeof value === "string" && value.trim().length > 0;
}

function validTerms(quantity: number, price: number) {
  return (
    positive(quantity) &&
    positive(price) &&
    Number.isSafeInteger(Math.round(quantity * price * 100))
  );
}

function validDraft(draft: MarketOrderDraft) {
  return (
    text(draft.title) &&
    text(draft.party) &&
    text(draft.channel) &&
    text(draft.unit) &&
    (draft.direction === "sale" || draft.direction === "purchase") &&
    (draft.method === undefined || text(draft.method)) &&
    validTerms(draft.quantity, draft.unitPrice)
  );
}

function validOffer(offer: OfferDraft) {
  return (
    text(offer.buyerId) &&
    text(offer.title) &&
    text(offer.unit) &&
    (offer.note === undefined || typeof offer.note === "string") &&
    validTerms(offer.quantity, offer.unitPrice)
  );
}

function validBooking(booking: BookingDraft) {
  return (
    text(booking.crop) &&
    text(booking.area) &&
    text(booking.availability) &&
    positive(booking.quantity)
  );
}

export function newMarketOrder(
  draft: MarketOrderDraft,
  id: string,
  at: number,
): MarketOrder {
  if (!validDraft(draft)) {
    throw new Error("Check the order details, quantity, and price.");
  }
  return {
    ...draft,
    id,
    status: "pending",
    createdAt: at,
    updatedAt: at,
    history: [{ status: "pending", at }],
  };
}

export function newMarketOffer(
  draft: OfferDraft,
  id: string,
  at: number,
): MarketOffer {
  if (!validOffer(draft)) {
    throw new Error("Check the buyer, quantity, and offer price.");
  }
  return { ...draft, id, createdAt: at };
}

export function newMarketBooking(
  draft: BookingDraft,
  id: string,
  at: number,
): MarketBooking {
  if (!validBooking(draft)) {
    throw new Error("Enter a crop, quantity, availability, and area.");
  }
  return { ...draft, id, createdAt: at };
}

function canTransition(current: OrderStatus, next: OrderStatus) {
  if (next === "cancelled") return current === "pending";
  return (
    current !== "completed" &&
    current !== "cancelled" &&
    orderStatuses.indexOf(next) === orderStatuses.indexOf(current) + 1
  );
}

export function reviseMarketOrder(
  order: MarketOrder,
  status: OrderStatus,
  at: number,
  terms?: OrderTerms,
): MarketOrder | null {
  if (!canTransition(order.status, status)) return null;
  if (terms && status !== "accepted" && status !== "arranged") return null;
  if (
    terms &&
    status === "arranged" &&
    (terms.quantity !== order.quantity || terms.unitPrice !== order.unitPrice)
  ) {
    return null;
  }
  const next = { ...order, ...terms };
  if (!validDraft(next)) return null;

  const timestamp = Math.max(order.updatedAt, at);
  return {
    ...next,
    status,
    updatedAt: timestamp,
    history: [...order.history, { status, at: timestamp }],
  };
}

export function reviseMarketOffer(
  offer: MarketOffer,
  terms: OfferTerms,
): MarketOffer | null {
  if (offer.orderId) return null;
  const next = { ...offer, ...terms };
  return validOffer(next) ? next : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function orderRecord(value: unknown): value is MarketOrder {
  if (!isRecord(value)) return false;
  const order = value as MarketOrder;
  return (
    text(order.id) &&
    validDraft(order) &&
    orderStatuses.includes(order.status) &&
    Number.isFinite(order.createdAt) &&
    Number.isFinite(order.updatedAt) &&
    Array.isArray(order.history) &&
    order.history.length > 0 &&
    order.history[0]?.status === "pending" &&
    order.history.at(-1)?.status === order.status &&
    order.history.every(
      (entry, index, history) =>
        isRecord(entry) &&
        orderStatuses.includes(entry.status) &&
        Number.isFinite(entry.at) &&
        (index === 0 ||
          (entry.at >= history[index - 1].at &&
            canTransition(history[index - 1].status, entry.status))),
    )
  );
}

function offerRecord(value: unknown): value is MarketOffer {
  if (!isRecord(value)) return false;
  const offer = value as MarketOffer;
  return (
    text(offer.id) &&
    validOffer(offer) &&
    Number.isFinite(offer.createdAt) &&
    (offer.orderId === undefined || text(offer.orderId))
  );
}

function bookingRecord(value: unknown): value is MarketBooking {
  if (!isRecord(value)) return false;
  const booking = value as MarketBooking;
  return (
    text(booking.id) &&
    validBooking(booking) &&
    Number.isFinite(booking.createdAt)
  );
}

export function readTradeSnapshot(raw: string | null): TradeSnapshot {
  if (!raw) return initialTrade;
  const value: unknown = JSON.parse(raw);
  if (!isRecord(value) || value.version !== 1) {
    throw new Error("Unsupported Market data.");
  }

  return {
    version: 1,
    orders: Array.isArray(value.orders) ? value.orders.filter(orderRecord) : [],
    offers: Array.isArray(value.offers) ? value.offers.filter(offerRecord) : [],
    bookings: Array.isArray(value.bookings)
      ? value.bookings.filter(bookingRecord)
      : [],
    verifiedBuyerIds: Array.isArray(value.verifiedBuyerIds)
      ? [...new Set(value.verifiedBuyerIds.filter(text))]
      : [],
  };
}
