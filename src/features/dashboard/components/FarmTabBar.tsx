import { type Tabs } from "expo-router";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { farmColors as c } from "../theme";
import { FarmIcon, type FarmIconName } from "./FarmIcon";
import { FarmPressable, useFarmReducedMotion } from "./FarmMotion";

type TabBarProps = Parameters<
  NonNullable<ComponentProps<typeof Tabs>["tabBar"]>
>[0];
const tabs: { route: string; label: string; icon: FarmIconName }[] = [
  { route: "index", label: "Home", icon: "home" },
  { route: "farm", label: "My Farm", icon: "leaf" },
  { route: "market", label: "Market", icon: "market" },
  { route: "services", label: "Services", icon: "services" },
  { route: "profile", label: "Profile", icon: "user" },
];

const DOCK_PADDING = 3;
const DOCK_BORDER = 1;
export const farmTabBarHeight = 52;

export function FarmTabBar({ state, navigation, descriptors }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);
  const reduceMotion = useFarmReducedMotion();
  const [position] = useState(() => new Animated.Value(0));
  const positioned = useRef(false);
  const previousWidth = useRef(0);
  const activeRoute = state.routes[state.index]?.name;
  const selectedRoute =
    activeRoute === "farm-details"
      ? "index"
      : activeRoute === "trade"
        ? "market"
        : activeRoute === "booking"
          ? "services"
          : activeRoute;
  const activeIndex = tabs.findIndex((tab) => tab.route === selectedRoute);
  const slotWidth =
    Math.max(0, width - (DOCK_PADDING + DOCK_BORDER) * 2) / tabs.length;

  useEffect(() => {
    if (!slotWidth || activeIndex < 0) return;
    const target = activeIndex * slotWidth;
    const resized = previousWidth.current !== width;
    previousWidth.current = width;
    if (!positioned.current || reduceMotion || resized) {
      position.setValue(target);
      positioned.current = true;
      return;
    }
    const animation = Animated.timing(position, {
      toValue: target,
      duration: 440,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== "web",
    });
    animation.start();
    return () => animation.stop();
  }, [activeIndex, position, reduceMotion, slotWidth, width]);

  return (
    <View
      pointerEvents="box-none"
      style={[s.area, { paddingBottom: Math.max(insets.bottom, 8) }]}
    >
      <View
        nativeID="farmease-tab-dock"
        style={s.bar}
        accessibilityRole="tablist"
        accessibilityLabel="Main navigation"
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        <Animated.View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[
            s.selection,
            {
              width: slotWidth,
              opacity: width > 0 && activeIndex >= 0 ? 1 : 0,
              transform: [{ translateX: position }],
            },
          ]}
        />
        {tabs.map((item) => {
          const route = state.routes.find(
            (candidate) => candidate.name === item.route,
          );
          if (!route) return null;
          const focused = activeRoute === route.name;
          const selected = selectedRoute === route.name;
          return (
            <FarmPressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={item.label}
              aria-selected={selected}
              accessibilityState={{ selected }}
              testID={descriptors[route.key]?.options.tabBarButtonTestID}
              onPress={() => {
                const event = navigation.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented)
                  navigation.navigate(route.name, route.params);
              }}
              onLongPress={() =>
                navigation.emit({ type: "tabLongPress", target: route.key })
              }
              style={({ pressed }) => [s.tab, pressed && s.pressed]}
            >
              <FarmIcon
                name={item.icon}
                color={selected ? c.forest : c.ink}
                size={17}
              />
              <Text style={[s.label, selected && s.selectedLabel]}>
                {item.label}
              </Text>
            </FarmPressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  area: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "transparent",
    paddingTop: 6,
    paddingHorizontal: 16,
  },
  bar: {
    flexDirection: "row",
    position: "relative",
    padding: DOCK_PADDING,
    borderWidth: DOCK_BORDER,
    borderColor: "#FFFFFF",
    borderRadius: 30,
    backgroundColor: "rgba(211, 216, 221, 0.64)",
    width: "100%",
    alignSelf: "center",
    boxShadow: "0 5px 18px rgba(26, 43, 28, 0.14)",
  },
  selection: {
    position: "absolute",
    left: DOCK_PADDING,
    top: DOCK_PADDING,
    bottom: DOCK_PADDING,
    borderRadius: 40,
    backgroundColor: c.lime,
    // borderWidth: StyleSheet.hairlineWidth,
    // borderColor: "#A3B36B",
  },
  tab: {
    flex: 1,
    // minHeight: farmTabBarHeight - 2 * (DOCK_PADDING + DOCK_BORDER),
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    paddingVertical: 6,
  },
  pressed: { opacity: 0.82 },
  label: {
    color: c.ink,
    fontSize: 11,
    fontWeight: "600",
    textAlign: "center",
  },
  selectedLabel: { color: c.forest, fontWeight: "700" },
});
