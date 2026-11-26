import { Pressable, Text, View } from "react-native";

import { useDemoFarm } from "../demo-store";
import { FarmIcon } from "./FarmIcon";

export function TaskList({
  limit,
  pendingOnly = false,
}: {
  limit?: number;
  pendingOnly?: boolean;
}) {
  const { tasks, toggleTask } = useDemoFarm();
  const visibleTasks = (
    pendingOnly ? tasks.filter((task) => !task.done) : tasks
  ).slice(0, limit);
  return (
    <View className="rounded-[16px] border border-farm-line bg-farm-surface px-[16px]">
      {visibleTasks.map((task, index) => (
        <Pressable
          key={task.id}
          accessibilityRole="checkbox"
          aria-checked={task.done}
          accessibilityLabel={`${task.title}, ${task.crop}, ${task.time}`}
          onPress={() => toggleTask(task.id)}
          className={`min-h-[76px] flex-row items-center gap-[12px] py-[14px] active:opacity-60 ${index > 0 ? "border-t border-farm-line" : ""}`}
        >
          <View
            className={`h-6 w-6 items-center justify-center rounded-[12px] border ${task.done ? "border-farm-forest bg-farm-forest" : "border-[#AEBBA0] bg-farm-surface"}`}
          >
            {task.done && <FarmIcon name="check" size={14} color="#FFFDF6" />}
          </View>
          <View className="flex-1 gap-1">
            <Text
              className={`text-[13px] font-medium ${task.done ? "text-farm-muted line-through" : "text-farm-ink"}`}
            >
              {task.title}
            </Text>
            <Text className="text-[11px] leading-4 text-farm-muted">
              {task.crop}
            </Text>
          </View>
          <Text className="max-w-[70px] text-right text-[10px] leading-4 text-farm-clay">
            {task.time}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
