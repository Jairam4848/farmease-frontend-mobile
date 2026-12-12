import { cssInterop } from "nativewind";
import {
  createContext,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import Reanimated, {
  Easing as LayoutEasing,
  FadeInDown,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

const MotionPreference = createContext(true);
const AnimatedPressable = Reanimated.createAnimatedComponent(Pressable);
cssInterop(AnimatedPressable, { className: "style" });
cssInterop(Reanimated.View, { className: "style" });
const easeOut = LayoutEasing.out(LayoutEasing.cubic);
const enter = FadeInDown.duration(480).easing(easeOut);
const exit = FadeOut.duration(240);
const layout = LinearTransition.duration(360).easing(easeOut);
const spaceActivates = new Set(["tab", "radio", "checkbox"]);

export function FarmMotionProvider({ children }: { children: ReactNode }) {
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    let active = true;
    let updated = false;
    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      (value) => {
        updated = true;
        setReduced(value);
      },
    );
    void AccessibilityInfo.isReduceMotionEnabled().then(
      (value) => {
        if (active && !updated) setReduced(value);
      },
      () => {},
    );
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return <MotionPreference value={reduced}>{children}</MotionPreference>;
}

export function useFarmReducedMotion() {
  return useContext(MotionPreference);
}

export function FarmReveal({
  children,
  className,
  style,
  delay = 0,
  animateLayout = false,
}: {
  children: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
  delay?: number;
  animateLayout?: boolean;
}) {
  const reduced = useFarmReducedMotion();
  return (
    <Reanimated.View
      className={className}
      style={style}
      entering={reduced ? undefined : delay ? enter.delay(delay) : enter}
      exiting={reduced ? undefined : exit}
      layout={reduced || !animateLayout ? undefined : layout}
    >
      {children}
    </Reanimated.View>
  );
}

export function FarmPressable({
  style,
  onPressIn,
  onPressOut,
  onHoverIn,
  onHoverOut,
  disabled,
  ...props
}: PressableProps) {
  const reduced = useFarmReducedMotion();
  const scale = useSharedValue(1);
  const [hovered, setHovered] = useState(false);
  const [held, setHeld] = useState(false);
  const role = props.role ?? props.accessibilityRole;
  const keyboardProps =
    Platform.OS === "web" && role && spaceActivates.has(role)
      ? {
          onKeyDown(event: KeyboardEvent<HTMLElement>) {
            if (event.key !== " " || event.target !== event.currentTarget)
              return;
            event.preventDefault();
            if (!disabled && !event.repeat) event.currentTarget.click();
          },
        }
      : undefined;
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  useEffect(() => {
    if (reduced || disabled) {
      scale.set(1);
      return;
    }
    scale.set(
      withTiming(held ? 0.978 : hovered ? 1.012 : 1, {
        duration: held ? 150 : 280,
        easing: easeOut,
      }),
    );
  }, [disabled, held, hovered, reduced, scale]);

  return (
    <AnimatedPressable
      {...props}
      {...keyboardProps}
      disabled={disabled}
      onPressIn={(event) => {
        setHeld(true);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setHeld(false);
        onPressOut?.(event);
      }}
      onHoverIn={(event) => {
        setHovered(true);
        onHoverIn?.(event);
      }}
      onHoverOut={(event) => {
        setHovered(false);
        onHoverOut?.(event);
      }}
      style={[
        typeof style === "function" ? style({ pressed: held, hovered }) : style,
        animatedStyle,
      ]}
    />
  );
}
