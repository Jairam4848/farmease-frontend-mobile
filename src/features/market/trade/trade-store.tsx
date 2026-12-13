import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  type BookingDraft,
  initialTrade,
  type MarketBooking,
  type MarketOffer,
  type MarketOrder,
  type MarketOrderDraft,
  newMarketBooking,
  newMarketOffer,
  newMarketOrder,
  type OfferDraft,
  type OfferTerms,
  type OrderStatus,
  type OrderTerms,
  readTradeSnapshot,
  reviseMarketOffer,
  reviseMarketOrder,
  type TradeSnapshot,
} from "./trade-model";

export type {
  MarketBooking,
  MarketOffer,
  MarketOrder,
  MarketOrderDraft,
  OrderStatus,
} from "./trade-model";

type TradeContextValue = Omit<TradeSnapshot, "version"> & {
  ready: boolean;
  storageError: string | null;
  createOrder: (draft: MarketOrderDraft) => MarketOrder;
  advanceOrder: (
    id: string,
    status: OrderStatus,
    terms?: OrderTerms,
  ) => boolean;
  addOffer: (draft: OfferDraft) => MarketOffer;
  updateOffer: (id: string, terms: OfferTerms) => boolean;
  confirmOffer: (id: string, draft: MarketOrderDraft) => MarketOrder;
  addBooking: (draft: BookingDraft) => MarketBooking;
  verifyBuyer: (id: string) => void;
};

const TradeContext = createContext<TradeContextValue | null>(null);
const pendingWrites = new Map<string, Promise<void>>();
const storageMessage = "Market changes could not be saved to this device.";

function nextId(prefix: string, timestamp: number) {
  return [prefix, timestamp, Math.random().toString(36).slice(2, 11)].join("-");
}

function persistTrade(key: string, snapshot: TradeSnapshot) {
  const previous = pendingWrites.get(key);
  const write = (previous ?? Promise.resolve())
    .catch(() => undefined)
    .then(() => AsyncStorage.setItem(key, JSON.stringify(snapshot)));
  pendingWrites.set(key, write);

  function release() {
    if (pendingWrites.get(key) === write) pendingWrites.delete(key);
  }

  void write.then(release, release);
  return write;
}

export function MarketTradeProvider({
  accountKey,
  children,
}: {
  accountKey?: string;
  children: ReactNode;
}) {
  const key = "farmease.market.v1:" + encodeURIComponent(accountKey ?? "demo");
  return (
    <TradeWorkspace key={key} storageKey={key}>
      {children}
    </TradeWorkspace>
  );
}

function TradeWorkspace({
  storageKey,
  children,
}: {
  storageKey: string;
  children: ReactNode;
}) {
  const [current, setCurrent] = useState(initialTrade);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const snapshot = useRef(initialTrade);
  const loaded = useRef(false);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    let active = true;

    async function load() {
      try {
        await pendingWrites.get(storageKey)?.catch(() => undefined);
        const next = readTradeSnapshot(await AsyncStorage.getItem(storageKey));
        if (!active) return;
        snapshot.current = next;
        loaded.current = true;
        setCurrent(next);
        setReady(true);
      } catch {
        if (active)
          setStorageError("Market data could not be read from this device.");
      }
    }

    void load();
    return () => {
      active = false;
      mounted.current = false;
      loaded.current = false;
    };
  }, [storageKey]);

  function getSnapshot() {
    if (!loaded.current) {
      throw new Error("Market data is not ready. Try opening Market again.");
    }
    return snapshot.current;
  }

  function commit(next: TradeSnapshot) {
    snapshot.current = next;
    setCurrent(next);
    void persistTrade(storageKey, next).then(
      () => {
        if (mounted.current && snapshot.current === next) setStorageError(null);
      },
      () => {
        if (mounted.current && snapshot.current === next)
          setStorageError(storageMessage);
      },
    );
  }

  function createOrder(draft: MarketOrderDraft) {
    const from = getSnapshot();
    const at = Date.now();
    const order = newMarketOrder(draft, nextId("order", at), at);
    commit({ ...from, orders: [order, ...from.orders] });
    return order;
  }

  function advanceOrder(id: string, status: OrderStatus, terms?: OrderTerms) {
    if (!loaded.current) return false;
    const from = snapshot.current;
    const order = from.orders.find((record) => record.id === id);
    const next = order && reviseMarketOrder(order, status, Date.now(), terms);
    if (!next) return false;

    commit({
      ...from,
      orders: from.orders.map((record) => (record.id === id ? next : record)),
    });
    return true;
  }

  function addOffer(draft: OfferDraft) {
    const from = getSnapshot();
    const at = Date.now();
    const offer = newMarketOffer(draft, nextId("offer", at), at);
    commit({ ...from, offers: [offer, ...from.offers] });
    return offer;
  }

  function updateOffer(id: string, terms: OfferTerms) {
    if (!loaded.current) return false;
    const from = snapshot.current;
    const offer = from.offers.find((record) => record.id === id);
    const next = offer && reviseMarketOffer(offer, terms);
    if (!next) return false;

    commit({
      ...from,
      offers: from.offers.map((record) => (record.id === id ? next : record)),
    });
    return true;
  }

  function confirmOffer(id: string, draft: MarketOrderDraft) {
    const from = getSnapshot();
    const offer = from.offers.find((record) => record.id === id);
    if (!offer) throw new Error("This offer could not be found.");
    if (offer.orderId) {
      const existing = from.orders.find(
        (record) => record.id === offer.orderId,
      );
      if (!existing) throw new Error("The linked order could not be found.");
      return existing;
    }

    const at = Date.now();
    const order = newMarketOrder(
      {
        ...draft,
        quantity: offer.quantity,
        unitPrice: offer.unitPrice,
        unit: offer.unit,
      },
      nextId("order", at),
      at,
    );
    commit({
      ...from,
      orders: [order, ...from.orders],
      offers: from.offers.map((record) =>
        record.id === id ? { ...record, orderId: order.id } : record,
      ),
    });
    return order;
  }

  function addBooking(draft: BookingDraft) {
    const from = getSnapshot();
    const at = Date.now();
    const booking = newMarketBooking(draft, nextId("booking", at), at);
    commit({ ...from, bookings: [booking, ...from.bookings] });
    return booking;
  }

  function verifyBuyer(id: string) {
    const from = getSnapshot();
    if (!id.trim() || from.verifiedBuyerIds.includes(id)) return;
    commit({ ...from, verifiedBuyerIds: [...from.verifiedBuyerIds, id] });
  }

  return (
    <TradeContext.Provider
      value={{
        orders: current.orders,
        offers: current.offers,
        bookings: current.bookings,
        verifiedBuyerIds: current.verifiedBuyerIds,
        ready,
        storageError,
        createOrder,
        advanceOrder,
        addOffer,
        updateOffer,
        confirmOffer,
        addBooking,
        verifyBuyer,
      }}
    >
      {children}
    </TradeContext.Provider>
  );
}

export function useMarketTrade() {
  const trade = useContext(TradeContext);
  if (!trade)
    throw new Error("Market trade screens require MarketTradeProvider.");
  return trade;
}
