import { Pressable, StyleSheet, Text, View } from "react-native";

import { useDemoFarm } from "../demo-store";
import { farmColors as c } from "../theme";
import { FarmIcon } from "./FarmIcon";

export function TaskList({
  limit,
  pendingOnly = false,
  taskId,
}: {
  limit?: number;
  pendingOnly?: boolean;
  taskId?: string;
}) {
  const { tasks, toggleTask } = useDemoFarm();
  const visibleTasks = tasks
    .filter(
      (task) => (!pendingOnly || !task.done) && (!taskId || task.id === taskId),
    )
    .slice(0, limit);

  if (!visibleTasks.length) {
    return <Text style={s.empty}>No activities to show.</Text>;
  }

  return (
    <View style={s.list}>
      {visibleTasks.map((task, index) => (
        <Pressable
          key={task.id}
          accessibilityRole="checkbox"
          aria-checked={task.done}
          accessibilityLabel={[task.title, task.crop, task.time].join(", ")}
          onPress={() => toggleTask(task.id)}
          style={({ pressed }) => [
            s.row,
            index > 0 && s.divider,
            pressed && s.pressed,
          ]}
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
        </Pressable>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  list: {
    borderRadius: 15,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
    paddingHorizontal: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 54,
    paddingVertical: 8,
    gap: 9,
  },
  divider: { borderTopWidth: 1, borderTopColor: c.line },
  pressed: { opacity: 0.65 },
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
  title: { color: c.ink, fontSize: 13, fontWeight: "700" },
  completed: { textDecorationLine: "line-through" },
  subtitle: { color: c.ink, fontSize: 11 },
  time: { color: c.clay, fontSize: 11, textAlign: "right", maxWidth: "30%" },
  empty: { color: c.ink, fontSize: 13 },
});
