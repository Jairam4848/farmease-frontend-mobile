import type { FarmTask } from "./demo-store";

const fullDate = new Intl.DateTimeFormat(undefined, {
  weekday: "long",
  month: "short",
  day: "numeric",
});

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getUpcomingTaskDates(today = new Date()) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + index,
      12,
    );
    return { date, key: getLocalDateKey(date) };
  });
}

export function formatTaskDate(key: string) {
  return fullDate.format(new Date(`${key}T12:00:00`));
}

export function isTaskOnDate(
  task: FarmTask,
  dateKey: string,
  todayKey = getLocalDateKey(),
) {
  if (task.date) return task.date === dateKey;
  return (
    dateKey === todayKey &&
    (task.time === "Morning" || task.time === "Afternoon")
  );
}
