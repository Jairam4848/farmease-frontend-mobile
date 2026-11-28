import { StyleSheet, Text, View } from "react-native";

import { useDemoFarm } from "../demo-store";
import { farmColors as c } from "../theme";
import { FarmIcon } from "./FarmIcon";
import { FarmPressable, FarmReveal } from "./FarmMotion";

export type TaskStatus = "All" | "To do" | "Done";

export function TaskList({
  limit,
  status = "All",
  taskId,
}: {
  limit?: number;
  status?: TaskStatus;
  taskId?: string;
}) {
  const { tasks, toggleTask } = useDemoFarm();
  const visibleTasks = tasks
    .filter((task) => {
      if (taskId && task.id !== taskId) return false;
      if (status === "To do") return !task.done;
      if (status === "Done") return task.done;
      return true;
    })
    .slice(0, limit);

  if (!visibleTasks.length) {
    const message =
      status === "Done"
        ? "Completed tasks will appear here."
        : status === "To do"
          ? "You’re all caught up."
          : "No tasks to show.";
    return <Text style={s.empty}>{message}</Text>;
  }

  return (
    <View style={s.list}>
      {visibleTasks.map((task, index) => (
        <FarmReveal key={task.id} style={index > 0 && s.divider} animateLayout>
          <FarmPressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: task.done }}
            accessibilityLabel={[task.title, task.crop, task.time].join(", ")}
            onPress={() => toggleTask(task.id)}
            style={s.row}
          >
            <View style={[s.checkbox, task.done && s.checked]}>
              {task.done && <FarmIcon name="check" size={15} color={c.white} />}
            </View>
            <View style={s.copy}>
              <Text style={[s.title, task.done && s.completed]}>
                {task.title}
              </Text>
              <Text style={s.subtitle}>{task.crop}</Text>
            </View>
            <Text style={s.time}>{task.time}</Text>
          </FarmPressable>
        </FarmReveal>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  list: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
    paddingHorizontal: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 64,
    paddingVertical: 9,
    gap: 10,
  },
  divider: { borderTopWidth: 1, borderTopColor: c.line },
  checkbox: {
    width: 25,
    height: 25,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: c.muted,
    backgroundColor: c.sage,
    alignItems: "center",
    justifyContent: "center",
  },
  checked: { borderColor: c.forest, backgroundColor: c.forest },
  copy: { flex: 1, gap: 2 },
  title: { color: c.ink, fontSize: 15, fontWeight: "700" },
  completed: { textDecorationLine: "line-through" },
  subtitle: { color: c.forest, fontSize: 13, lineHeight: 18 },
  time: {
    color: c.clay,
    fontSize: 13,
    fontWeight: "600",
    textAlign: "right",
    maxWidth: "30%",
  },
  empty: { color: c.forest, fontSize: 14, padding: 14 },
});
