import { useState } from "react";
import { Keyboard, Text, View } from "react-native";

import { AppInput } from "@/components/ui/AppInput";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { formatRupees, positiveNumber } from "@/features/dashboard/theme";
import {
  type MarketOrder,
  type OrderStatus,
  useMarketTrade,
} from "./trade-store";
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
  tradeTime,
  tradeTitle,
} from "./TradeViewUI";

const statusLabels: Record<OrderStatus, string> = {
  pending: "Order received",
  accepted: "Quantity and price confirmed",
  prepared: "Products prepared",
  arranged: "Delivery arranged",
  "picked-up": "Picked up",
  "out-for-delivery": "Out for delivery",
  received: "Products received",
  settled: "Settlement recorded",
  completed: "Order completed",
  cancelled: "Order cancelled",
};

const workflow = [
  "pending",
  "accepted",
  "prepared",
  "arranged",
  "picked-up",
  "out-for-delivery",
  "received",
  "settled",
  "completed",
] as const satisfies readonly OrderStatus[];

const filters = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
] as const;
type OrderFilter = (typeof filters)[number]["value"];

function toFilter(value?: string): OrderFilter {
  return filters.find((filter) => filter.value === value)?.value ?? "all";
}

function matchesFilter(order: MarketOrder, filter: OrderFilter) {
  if (filter === "all") return true;
  if (filter === "pending")
    return order.status !== "cancelled" && order.status !== "completed";
  return order.status === filter;
}

function orderAmount(order: MarketOrder) {
  return Math.round(order.quantity * order.unitPrice * 100) / 100;
}

export function TradeOrders({
  section,
  orderId,
  status,
}: {
  section: string;
  orderId?: string;
  status?: string;
}) {
  const { orders, ready, storageError } = useMarketTrade();
  if (!ready) {
    return (
      <TradeEmpty
        title={storageError ? "Market records unavailable" : "Loading orders"}
        detail={storageError ?? "Opening the records saved on this device."}
      />
    );
  }
  if (section === "payments") return <PaymentHistory orders={orders} />;
  const order = orders.find((record) => record.id === orderId);
  if (orderId && !order) {
    return (
      <TradeEmpty
        title="Order unavailable"
        detail="Return to Order Management to find a saved order."
      />
    );
  }
  if (order)
    return (
      <OrderDetail
        key={order.id}
        order={order}
        tracking={section === "tracking"}
      />
    );
  if (section === "tracking") return <TrackingList orders={orders} />;
  return (
    <OrdersList
      key={status ?? "all"}
      orders={orders}
      initialFilter={toFilter(status)}
    />
  );
}

function OrdersList({
  orders,
  initialFilter,
}: {
  orders: MarketOrder[];
  initialFilter: OrderFilter;
}) {
  const [filter, setFilter] = useState(initialFilter);
  const filtered = orders.filter((order) => matchesFilter(order, filter));
  const pendingCount = orders.filter((order) =>
    matchesFilter(order, "pending"),
  ).length;
  return (
    <FarmReveal className="gap-1.5">
      <View className="flex-row items-center gap-3 rounded-[14px] bg-[#173B32] px-3 py-2.5">
        <View className="min-w-0 flex-1">
          <Text
            accessibilityRole="header"
            className="text-[14px] font-semibold leading-[19px] text-[#F9F8ED]"
          >
            Your order book
          </Text>
          <Text className="text-[11px] leading-4 text-[#D4DFCC]">
            Saved on this device
          </Text>
        </View>
        <View className="shrink-0 items-center border-l border-[#527267] pl-3">
          <Text className="text-[23px] font-semibold leading-7 tabular-nums text-[#E5EAB6]">
            {pendingCount}
          </Text>
          <Text className="text-[11px] leading-4 text-[#F9F8ED]">
            In progress
          </Text>
        </View>
      </View>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Order status filter"
        className="flex-row flex-wrap items-center gap-x-1.5"
      >
        {filters.map(({ value, label }) => {
          const selected = filter === value;
          return (
            <FarmPressable
              key={value}
              accessibilityRole="radio"
              accessibilityLabel={label}
              accessibilityState={{ checked: selected }}
              onPress={() => setFilter(value)}
              className="min-h-[44px] min-w-[44px] max-w-full items-center justify-center"
            >
              <View
                className="min-h-[28px] min-w-[40px] max-w-full items-center justify-center rounded-full border px-2"
                style={
                  selected
                    ? { backgroundColor: "#173B32", borderColor: "#173B32" }
                    : { backgroundColor: "#FFFDF6", borderColor: "#D7DDC9" }
                }
              >
                <Text
                  className="text-center text-[12px] font-medium leading-4"
                  style={{ color: selected ? "#FFFFFF" : "#243A2F" }}
                >
                  {label}
                </Text>
              </View>
            </FarmPressable>
          );
        })}
      </View>
      {filtered.length ? (
        <View className="overflow-hidden rounded-[13px] border border-[#E1E1CE] bg-farm-surface">
          {filtered.map((order) => (
            <TradeRow
              key={order.id}
              title={order.title}
              detail={`${order.party} · ${statusLabels[order.status]}`}
              icon={order.direction === "purchase" ? "cart" : "clipboard"}
              aside={
                <Text className="max-w-[31%] text-right text-[12px] text-farm-forest">
                  {formatRupees(orderAmount(order))}
                </Text>
              }
              onPress={() => openTradePage("orders", { orderId: order.id })}
            />
          ))}
        </View>
      ) : (
        <View className="flex-row items-center gap-2.5 rounded-[13px] border border-[#E1E1CE] bg-farm-surface px-2.5 py-2">
          <View className="h-[33px] w-[33px] shrink-0 items-center justify-center rounded-lg bg-[#F1E8D7]">
            <FarmIcon
              name={orders.length ? "search" : "clipboard"}
              size={16}
              color="#74532B"
            />
          </View>
          <View className="min-w-0 flex-1">
            <Text accessibilityRole="header" className={tradeTitle}>
              {orders.length ? "No matching orders" : "No orders yet"}
            </Text>
            <Text className={tradeMuted}>
              {orders.length
                ? "Choose a different status to see your orders."
                : "Confirm a buyer deal or place a demo supply order to start."}
            </Text>
          </View>
        </View>
      )}
      <View className="flex-row flex-wrap gap-2">
        <View className="min-w-[125px] flex-1">
          <TradeAction
            title="Buyer requests"
            icon="market"
            secondary
            onPress={() => openTradePage("buyers")}
          />
        </View>
        <View className="min-w-[125px] flex-1">
          <TradeAction
            title="Track deliveries"
            icon="truck"
            secondary
            onPress={() => openTradePage("tracking")}
          />
        </View>
      </View>
    </FarmReveal>
  );
}

const nextLabels: Partial<Record<OrderStatus, string>> = {
  prepared: "Mark products prepared",
  arranged: "Confirm delivery arrangement",
  "picked-up": "Mark picked up",
  "out-for-delivery": "Mark out for delivery",
  received: "Mark products received",
  settled: "Record demo settlement",
  completed: "Complete order",
};

function OrderDetail({
  order,
  tracking,
}: {
  order: MarketOrder;
  tracking: boolean;
}) {
  const { advanceOrder } = useMarketTrade();
  const [quantity, setQuantity] = useState(String(order.quantity));
  const [price, setPrice] = useState(String(order.unitPrice));
  const [method, setMethod] = useState(order.method ?? "");
  const [error, setError] = useState<string | null>(null);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const nextStatus =
    workflow[workflow.indexOf(order.status as (typeof workflow)[number]) + 1];
  const canAdvance =
    !tracking && order.status !== "cancelled" && order.status !== "completed";

  function advance(status: OrderStatus) {
    let terms:
      { quantity: number; unitPrice: number; method?: string } | undefined;
    if (status === "accepted") {
      const amount = positiveNumber(quantity);
      const rate = positiveNumber(price);
      if (amount === null || rate === null || !Number.isFinite(amount * rate)) {
        setError(
          "Enter positive quantity and price with up to two decimal places.",
        );
        return;
      }
      terms = {
        quantity: amount,
        unitPrice: rate,
        method: method.trim() || undefined,
      };
    }
    if (status === "arranged") {
      const deliveryMethod = method.trim();
      if (!deliveryMethod) {
        setError("Enter a pickup or delivery arrangement.");
        return;
      }
      terms = {
        quantity: order.quantity,
        unitPrice: order.unitPrice,
        method: deliveryMethod,
      };
    }
    if (!advanceOrder(order.id, status, terms)) {
      setError(
        "This order has changed. Check its current status before updating.",
      );
      return;
    }
    Keyboard.dismiss();
    setError(null);
    setConfirmingCancel(false);
  }

  return (
    <FarmReveal className="gap-2.5" animateLayout>
      <View className="gap-1.5 rounded-[15px] bg-[#163F34] p-3">
        <Text className="text-[12px] font-medium text-[#DAE6CB]">
          {order.channel} · Demo order
        </Text>
        <Text
          accessibilityRole="header"
          className="text-[19px] font-semibold text-[#F9F5E7]"
        >
          {order.title}
        </Text>
        <Text className="text-[13px] text-[#E6ECD8]">{order.party}</Text>
        <View className="flex-row flex-wrap justify-between gap-2 border-t border-[#46705A] pt-2">
          <Text className="text-[12px] text-[#F9F5E7]">
            {tonnes.format(order.quantity)} × {formatRupees(order.unitPrice)}/
            {order.unit}
          </Text>
          <Text className="text-[14px] font-semibold text-[#E0EBA9]">
            {formatRupees(orderAmount(order))}
          </Text>
        </View>
      </View>
      {!!order.method && (
        <View className="flex-row items-center gap-2 rounded-[12px] bg-[#E6EEEA] p-2.5">
          <FarmIcon name="truck" size={17} color="#264E46" />
          <View className="min-w-0 flex-1">
            <Text className={tradeTitle}>Delivery arrangement</Text>
            <Text className={tradeMuted}>{order.method}</Text>
          </View>
        </View>
      )}
      {canAdvance && (
        <View className={tradeCard}>
          <Text accessibilityRole="header" className={tradeTitle}>
            {statusLabels[order.status]}
          </Text>
          {order.status === "pending" && (
            <>
              <Text className={tradeMuted}>
                Accept the order after confirming quantity and price, or reject
                it.
              </Text>
              <AppInput
                label={`Quantity (${order.unit})`}
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="decimal-pad"
                maxLength={12}
              />
              <AppInput
                label={`Price per ${order.unit} (₹)`}
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
                maxLength={12}
              />
            </>
          )}
          {order.status === "prepared" && (
            <AppInput
              label="Delivery or pickup arrangement"
              value={method}
              onChangeText={setMethod}
              placeholder="e.g. Buyer pickup on Friday"
              maxLength={120}
            />
          )}
          {order.status === "received" && (
            <Text className={tradeMuted}>
              This only adds a local demo entry to Payment History.
            </Text>
          )}
          <TradeFeedback message={error} />
          {confirmingCancel ? (
            <>
              <Text className={tradeBody}>
                Reject this order and move it to Cancelled?
              </Text>
              <TradeAction
                title="Confirm rejection"
                icon="close"
                onPress={() => advance("cancelled")}
              />
              <TradeAction
                title="Keep order"
                secondary
                onPress={() => setConfirmingCancel(false)}
              />
            </>
          ) : (
            <>
              {nextStatus && (
                <TradeAction
                  title={
                    order.status === "pending"
                      ? "Accept and confirm terms"
                      : (nextLabels[nextStatus] ?? "Update order")
                  }
                  icon="check"
                  onPress={() => advance(nextStatus)}
                />
              )}
              {order.status === "pending" && (
                <TradeAction
                  title="Reject order"
                  secondary
                  icon="close"
                  onPress={() => setConfirmingCancel(true)}
                />
              )}
            </>
          )}
        </View>
      )}

      <View className={tradeCard}>
        <Text accessibilityRole="header" className={tradeTitle}>
          {tracking ? "Delivery timeline" : "Order timeline"}
        </Text>
        {tracking && (
          <Text className={tradeMuted}>
            Status updates reflect this demo order’s saved history.
          </Text>
        )}
        <OrderTimeline order={order} />
      </View>
      {tracking ? (
        <TradeAction
          title="Open order management"
          icon="clipboard"
          secondary
          onPress={() => openTradePage("orders", { orderId: order.id })}
        />
      ) : (
        <TradeAction
          title="View delivery tracking"
          icon="truck"
          secondary
          onPress={() => openTradePage("tracking", { orderId: order.id })}
        />
      )}
    </FarmReveal>
  );
}

function OrderTimeline({ order }: { order: MarketOrder }) {
  const steps =
    order.status === "cancelled"
      ? order.history.map(({ status }) => status)
      : workflow;
  return (
    <View>
      {steps.map((status, index) => {
        const event = order.history.find((record) => record.status === status);
        const current = status === order.status;
        return (
          <View
            key={status}
            className={`min-h-[38px] flex-row items-center gap-2 py-1.5 ${index > 0 ? "border-t border-[#EAECDF]" : ""}`}
          >
            <View
              accessibilityElementsHidden
              className={`h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full ${current ? "bg-[#DEEDAA]" : event ? "bg-[#EAF0DF]" : "border border-[#CED6C3]"}`}
            >
              {event && (
                <FarmIcon
                  name={status === "cancelled" ? "close" : "check"}
                  size={11}
                  color="#284D3B"
                />
              )}
            </View>
            <View className="min-w-0 flex-1">
              <Text
                className={`text-[12px] leading-[16px] ${current ? "font-semibold text-farm-forest" : "text-[#55665C]"}`}
              >
                {statusLabels[status]}
                {current ? " · Current" : ""}
              </Text>
              {event && (
                <Text className={tradeMuted}>{tradeTime(event.at)}</Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

function TrackingList({ orders }: { orders: MarketOrder[] }) {
  const tracked = orders.filter((order) => order.status !== "cancelled");
  return tracked.length ? (
    <FarmReveal className="gap-2">
      <Text className={tradeBody}>
        Follow saved milestones from order acceptance to delivery and
        settlement.
      </Text>
      <View className="overflow-hidden rounded-[13px] border border-[#E1E1CE] bg-farm-surface">
        {tracked.map((order) => (
          <TradeRow
            key={order.id}
            icon="truck"
            title={order.title}
            detail={`${order.party} · ${statusLabels[order.status]}`}
            onPress={() => openTradePage("tracking", { orderId: order.id })}
          />
        ))}
      </View>
    </FarmReveal>
  ) : (
    <TradeEmpty
      title="No deliveries to track"
      detail="Place a demo supply order or confirm a buyer deal and follow its progress here."
    />
  );
}

function PaymentHistory({ orders }: { orders: MarketOrder[] }) {
  const settled = orders
    .flatMap((order) => {
      const event = order.history.find((record) => record.status === "settled");
      return event ? [{ order, at: event.at }] : [];
    })
    .sort((a, b) => b.at - a.at);
  const credited = settled.reduce(
    (total, entry) =>
      total + (entry.order.direction === "sale" ? orderAmount(entry.order) : 0),
    0,
  );
  const debited = settled.reduce(
    (total, entry) =>
      total +
      (entry.order.direction === "purchase" ? orderAmount(entry.order) : 0),
    0,
  );

  return (
    <FarmReveal className="gap-2.5">
      <View className="flex-row flex-wrap gap-2">
        <View className="min-w-[125px] flex-1 gap-1 rounded-[13px] bg-[#E6EEDB] p-3">
          <Text className={tradeMuted}>Demo sales recorded</Text>
          <Text className="text-[17px] font-semibold text-farm-forest">
            {formatRupees(credited)}
          </Text>
        </View>
        <View className="min-w-[125px] flex-1 gap-1 rounded-[13px] bg-[#F4E9CF] p-3">
          <Text className={tradeMuted}>Demo purchases recorded</Text>
          <Text className="text-[17px] font-semibold text-[#5C4727]">
            {formatRupees(debited)}
          </Text>
        </View>
      </View>
      <Text className={tradeMuted}>
        Settlement records are saved on this device.
      </Text>
      {settled.length ? (
        <View className="overflow-hidden rounded-[13px] border border-[#E1E1CE] bg-farm-surface">
          {settled.map(({ order, at }) => (
            <TradeRow
              key={order.id}
              title={order.title}
              detail={`${order.party} · ${tradeTime(at)}`}
              icon="wallet"
              aside={
                <Text className="max-w-[33%] text-right text-[12px] font-medium text-farm-forest">
                  {order.direction === "sale" ? "+" : "−"}
                  {formatRupees(orderAmount(order))}
                </Text>
              }
              onPress={() => openTradePage("orders", { orderId: order.id })}
            />
          ))}
        </View>
      ) : (
        <TradeEmpty
          title="No settlements yet"
          detail="Record a demo settlement from an order after it is marked received."
        />
      )}
      <TradeAction
        title="Open order management"
        icon="clipboard"
        secondary
        onPress={() => openTradePage("orders")}
      />
    </FarmReveal>
  );
}
