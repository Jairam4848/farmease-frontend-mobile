import { Text, View } from "react-native";

import { farmColors as c } from "../theme";
import { FarmIcon } from "./FarmIcon";
import { FarmPressable } from "./FarmMotion";

type HomeSectionHeadingProps = {
  title: string;
  caption?: string;
} & (
  | { action: string; onAction: () => void }
  | { action?: never; onAction?: never }
);

export function HomeSectionHeading({
  title,
  caption,
  action,
  onAction,
}: HomeSectionHeadingProps) {
  return (
    <View className="min-h-7 flex-row flex-wrap items-center justify-between gap-x-2">
      <Text
        accessibilityRole="header"
        className="min-w-0 flex-1 text-[17px] font-bold leading-[22px] tracking-[-0.45px] text-[#24392D]"
      >
        {title}
      </Text>
      {caption && (
        <Text className="text-[11px] font-medium leading-[15px] text-[#506156]">
          {caption}
        </Text>
      )}
      {action && onAction && (
        <FarmPressable
          accessibilityRole="button"
          onPress={onAction}
          className="min-h-[44px] min-w-[44px] flex-row items-center gap-1 py-1 active:opacity-60"
        >
          <Text className="text-[12px] font-semibold leading-[16px] text-[#315945]">
            {action}
          </Text>
          <FarmIcon name="forward" size={13} color={c.forest} />
        </FarmPressable>
      )}
    </View>
  );
}
