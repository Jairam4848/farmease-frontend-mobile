import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  DashboardModal,
  FarmButton,
} from "@/features/dashboard/components/DashboardUI";
import { FarmIcon } from "@/features/dashboard/components/FarmIcon";
import {
  FarmPressable,
  FarmReveal,
} from "@/features/dashboard/components/FarmMotion";
import { FarmTaskForm } from "@/features/dashboard/components/FarmTaskForm";
import { FarmBrandHeader } from "@/features/dashboard/components/FarmWorkspaceUI";
import { useDemoFarm, type FarmTask } from "@/features/dashboard/demo-store";
import {
  formatTaskDate,
  getUpcomingTaskDates,
  isTaskOnDate,
} from "@/features/dashboard/task-schedule";
import { farmColors as c, farmSerif } from "@/features/dashboard/theme";
import { useOnboardingFlow } from "@/features/onboarding/flow-context";

import { ActivityDateRail } from "../components/ActivityDateRail";
import {
  DestinationLink,
  HomeDestination,
  homeDetailStyles as common,
} from "../components/HomeDestination";

const windows = ["Morning", "Afternoon", "This week"];
const filters = ["All", "Today", "This week"] as const;
type TimeFilter = (typeof filters)[number];
type AgendaSelection = TimeFilter | { date: string };

const taskNotes: Record<string, string> = {
  moisture:
    "Check more than one point in the north field. Note how the soil feels and mark any unusual dry patches for your next field walk.",
  growth:
    "Compare the same plants with your last visit. Record changes in plant height and boll development.",
  harvest:
    "Review likely harvest lots and write down the labour, equipment and collection window each one needs.",
};

export function ActivitiesScreen() {
  const { add } = useLocalSearchParams<{ add?: string }>();
  const { account } = useOnboardingFlow();
  const { tasks, toggleTask, addTask } = useDemoFarm();
  const [filter, setFilter] = useState<AgendaSelection>("All");
  const [addingDate, setAddingDate] = useState<string | null>(null);
  const dates = getUpcomingTaskDates();
  const today = dates[0].key;
  const activityDate = addingDate ?? (add === "1" ? today : null);
  const fields = account?.parcels.map(
    (parcel) => `${parcel.name} · ${parcel.crop}`,
  );
  const selectedDate =
    typeof filter === "object"
      ? filter.date
      : filter === "Today"
        ? today
        : undefined;
  const doneCount = tasks.filter((task) => task.done).length;
  const shown = tasks.filter((task) => {
    if (selectedDate) return isTaskOnDate(task, selectedDate, today);
    if (filter === "This week") {
      return task.date
        ? dates.some(({ key }) => key === task.date)
        : task.time === "This week";
    }
    return true;
  });
  const groups = [...new Set([...windows, ...shown.map(({ time }) => time)])];
  const percent = tasks.length
    ? Math.round((doneCount / tasks.length) * 100)
    : 0;

  function selectDate(date: string) {
    setFilter(date === today ? "Today" : { date });
  }

  function closeAdd() {
    setAddingDate(null);
    if (add === "1") router.setParams({ add: undefined });
  }

  return (
    <HomeDestination>
      <FarmBrandHeader />
      <View style={s.summary}>
        <Text accessibilityRole="header" style={s.summaryTitle}>
          Farm agenda
        </Text>
        <Text style={s.summaryText}>
          {doneCount} of {tasks.length} activities done
        </Text>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel="Activity completion"
          accessibilityValue={{ min: 0, max: 100, now: percent }}
          style={s.progress}
        >
          <View style={[s.progressFill, { width: `${percent}%` }]} />
        </View>
      </View>

      <View style={common.section}>
        <Text accessibilityRole="header" style={common.sectionTitle}>
          Activity calendar
        </Text>
        <ActivityDateRail
          dates={dates}
          selected={selectedDate}
          label="Choose an agenda date"
          onSelect={selectDate}
        />
        {selectedDate && (
          <Text style={common.small}>{formatTaskDate(selectedDate)}</Text>
        )}
      </View>

      <View style={s.controls}>
        <View
          style={s.filters}
          accessibilityRole="radiogroup"
          accessibilityLabel="Agenda filter"
        >
          {filters.map((choice) => (
            <FarmPressable
              key={choice}
              accessibilityRole="radio"
              accessibilityState={{ checked: filter === choice }}
              onPress={() => setFilter(choice)}
              style={[s.filter, filter === choice && s.filterSelected]}
            >
              <Text
                style={[
                  s.filterLabel,
                  filter === choice && s.filterLabelSelected,
                ]}
              >
                {choice}
              </Text>
            </FarmPressable>
          ))}
        </View>
        <FarmPressable
          onPress={() => setAddingDate(selectedDate ?? today)}
          accessibilityRole="button"
          style={s.add}
        >
          <FarmIcon name="plus" size={17} color={c.forest} />
          <Text style={s.filterLabel}>Add activity</Text>
        </FarmPressable>
      </View>

      {shown.length === 0 && (
        <View style={common.panel}>
          <Text style={common.body}>
            {selectedDate
              ? "No activities on this date."
              : "Nothing planned in this time window."}
          </Text>
        </View>
      )}

      {groups.map((time) => {
        const group = shown.filter((task) => task.time === time);
        if (!group.length) return null;
        return (
          <FarmReveal key={time} style={common.section} animateLayout>
            <Text accessibilityRole="header" style={common.sectionTitle}>
              {time}
            </Text>
            <View style={s.group}>
              {group.map((task, index) => (
                <View style={[s.task, index > 0 && s.divider]} key={task.id}>
                  <FarmPressable
                    accessibilityRole="checkbox"
                    accessibilityLabel={`Completed: ${task.title}`}
                    accessibilityState={{ checked: task.done }}
                    onPress={() => toggleTask(task.id)}
                    style={s.checkTarget}
                  >
                    <View style={[s.checkbox, task.done && s.checked]}>
                      {task.done && (
                        <FarmIcon name="check" size={15} color={c.white} />
                      )}
                    </View>
                  </FarmPressable>
                  <FarmPressable
                    accessibilityRole="button"
                    accessibilityLabel={`View ${task.title}, ${task.crop}`}
                    style={s.taskDetails}
                    onPress={() =>
                      router.push({
                        pathname: "/(home)/activities/[id]",
                        params: { id: task.id },
                      })
                    }
                  >
                    <View style={s.taskCopy}>
                      <Text style={s.taskTitle}>{task.title}</Text>
                      <Text style={common.small}>{task.crop}</Text>
                      {task.date && !selectedDate && (
                        <Text style={common.small}>
                          {formatTaskDate(task.date)}
                        </Text>
                      )}
                    </View>
                    <FarmIcon name="chevron" size={16} color={c.forest} />
                  </FarmPressable>
                </View>
              ))}
            </View>
          </FarmReveal>
        );
      })}

      <DashboardModal
        title="Add farm activity"
        visible={activityDate !== null}
        onClose={closeAdd}
      >
        <View style={common.section}>
          <Text accessibilityRole="header" style={s.taskTitle}>
            Activity date
          </Text>
          <ActivityDateRail
            dates={dates}
            selected={activityDate ?? undefined}
            label="Choose an activity date"
            onSelect={setAddingDate}
          />
          {activityDate && (
            <Text style={common.small}>{formatTaskDate(activityDate)}</Text>
          )}
        </View>
        <FarmTaskForm
          specificDate
          fields={fields}
          onSave={(task) => {
            if (!activityDate) return;
            addTask({ ...task, date: activityDate });
            selectDate(activityDate);
            closeAdd();
          }}
        />
      </DashboardModal>
    </HomeDestination>
  );
}

export function ActivityDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tasks, toggleTask } = useDemoFarm();
  const task = tasks.find((candidate) => candidate.id === id);

  if (!task) {
    return (
      <HomeDestination>
        <FarmBrandHeader />
        <Text accessibilityRole="header" style={common.title}>
          Activity unavailable
        </Text>
        <Text style={common.body}>
          Open your agenda to see the activities saved in this session.
        </Text>
        <DestinationLink
          label="Open farm agenda"
          icon="clipboard"
          href="/(home)/activities"
        />
      </HomeDestination>
    );
  }

  return <TaskDetail task={task} onToggle={() => toggleTask(task.id)} />;
}

function TaskDetail({
  task,
  onToggle,
}: {
  task: FarmTask;
  onToggle: () => void;
}) {
  const note = taskNotes[task.id];
  return (
    <HomeDestination>
      <FarmBrandHeader />
      <View style={common.section}>
        <View style={s.detailIcon}>
          <FarmIcon name="clipboard" size={24} color={c.forest} />
        </View>
        <Text accessibilityRole="header" style={common.title}>
          {task.title}
        </Text>
        <Text style={common.body}>{task.crop}</Text>
      </View>
      <View style={common.panel}>
        <View style={s.metaRow}>
          <Text style={common.small}>When</Text>
          <Text style={s.taskTitle}>
            {task.date
              ? `${formatTaskDate(task.date)} · ${task.time}`
              : task.time}
          </Text>
        </View>
        <View style={s.metaRow}>
          <Text style={common.small}>Status</Text>
          <Text
            accessibilityLiveRegion="polite"
            style={[s.status, task.done && s.statusDone]}
          >
            {task.done ? "Done" : "To do"}
          </Text>
        </View>
      </View>
      {note && (
        <View style={common.section}>
          <Text accessibilityRole="header" style={common.sectionTitle}>
            Field note
          </Text>
          <Text style={common.body}>{note}</Text>
        </View>
      )}
      <FarmButton
        title={task.done ? "Move back to To do" : "Mark as done"}
        onPress={onToggle}
      />
    </HomeDestination>
  );
}

const s = StyleSheet.create({
  summary: {
    backgroundColor: c.forest,
    borderRadius: 16,
    borderTopRightRadius: 35,
    padding: 17,
    gap: 7,
  },
  summaryTitle: {
    fontFamily: farmSerif,
    fontSize: 32,
    color: c.white,
    letterSpacing: -0.7,
  },
  summaryText: { color: c.sage, fontSize: 14, fontVariant: ["tabular-nums"] },
  progress: {
    height: 5,
    borderRadius: 3,
    overflow: "hidden",
    backgroundColor: "#536C58",
    marginTop: 3,
  },
  progressFill: { height: "100%", backgroundColor: c.lime },
  controls: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 7,
  },
  filters: { flexDirection: "row", flexWrap: "wrap", gap: 5 },
  filter: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: c.line,
    backgroundColor: c.white,
  },
  filterSelected: { borderColor: c.forest, backgroundColor: c.forest },
  filterLabel: { color: c.forest, fontSize: 13, fontWeight: "700" },
  filterLabelSelected: { color: c.white },
  add: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
  },
  group: {
    backgroundColor: c.white,
    borderWidth: 1,
    borderColor: c.line,
    borderRadius: 14,
    paddingHorizontal: 7,
  },
  task: { flexDirection: "row", alignItems: "stretch" },
  divider: { borderTopWidth: 1, borderColor: c.line },
  checkTarget: { minWidth: 44, alignItems: "center", justifyContent: "center" },
  checkbox: {
    width: 25,
    height: 25,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#7A886E",
    alignItems: "center",
    justifyContent: "center",
  },
  checked: { backgroundColor: c.forest, borderColor: c.forest },
  taskDetails: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 58,
    gap: 6,
    paddingHorizontal: 6,
    paddingVertical: 7,
  },
  taskCopy: { flex: 1, gap: 2 },
  taskTitle: { color: c.ink, fontSize: 15, fontWeight: "700", flexShrink: 1 },
  detailIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: c.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  metaRow: {
    minHeight: 36,
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 9,
    alignItems: "center",
  },
  status: {
    color: c.forest,
    backgroundColor: c.sage,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 13,
    fontWeight: "700",
    flexShrink: 1,
  },
  statusDone: { backgroundColor: c.lime },
});
