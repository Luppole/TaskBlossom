import { addDays, startOfWeek, today, type Day } from './dates';
import { byUrgency, type Data, type Task } from './model';

export interface WeekPlan {
  days: { day: Day; open: Task[]; done: Task[] }[];
  /** Open tasks that have no day, or a day that has passed without them. */
  waiting: Task[];
}

/** The week around a day, from Sunday to Saturday. */
export function weekPlan(tasks: Task[], around: Day, now: Day = today()): WeekPlan {
  const first = startOfWeek(around);
  const open = tasks.filter((t) => !t.doneOn).sort(byUrgency);
  return {
    days: Array.from({ length: 7 }, (_, i) => {
      const day = addDays(first, i);
      return {
        day,
        open: open.filter((t) => t.due === day && day >= now),
        done: tasks.filter((t) => t.doneOn && (t.due ?? t.doneOn) === day),
      };
    }),
    waiting: open.filter((t) => !t.due || t.due < now),
  };
}

/** Gives a task another day, or none. */
export const moveTask = (data: Data, id: string, due: Day | null): Data => ({
  ...data,
  tasks: data.tasks.map((t) => (t.id === id ? { ...t, due } : t)),
});
