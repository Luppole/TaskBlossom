import { addDays, startOfWeek, today, type Day } from './dates';
import type { Data } from './model';

/** How much was done each day. Every 25 minutes of focus count like a task. */
export function growth(data: Data): Map<Day, number> {
  const done = new Map<Day, number>();
  const focus = new Map<Day, number>();
  for (const task of data.tasks) if (task.doneOn) done.set(task.doneOn, (done.get(task.doneOn) ?? 0) + 1);
  for (const s of data.focus) focus.set(s.day, (focus.get(s.day) ?? 0) + s.minutes);
  for (const [day, minutes] of focus) {
    const count = Math.floor(minutes / 25);
    if (count > 0) done.set(day, (done.get(day) ?? 0) + count);
  }
  return done;
}

/** From bare soil (0) through a sprout, a stem and a bud to a flower (4). */
export const stage = (count: number): 0 | 1 | 2 | 3 | 4 =>
  count <= 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count === 3 ? 3 : 4;

/** Days in a row with something done. Today only breaks it once it is over. */
export function streak(done: Map<Day, number>, now: Day = today()): number {
  let day = done.get(now) ? now : addDays(now, -1);
  let length = 0;
  for (; done.get(day); day = addDays(day, -1)) length++;
  return length;
}

export function longestStreak(done: Map<Day, number>): number {
  let best = 0;
  for (const day of done.keys()) {
    if (done.get(addDays(day, -1))) continue;
    let length = 0;
    for (let d = day; done.get(d); d = addDays(d, 1)) length++;
    best = Math.max(best, length);
  }
  return best;
}

export interface Achievement {
  id: string;
  kind: 'tasks' | 'streak' | 'flowers' | 'focus' | 'workouts';
  goal: number;
  now: number;
}

export function achievements(data: Data): Achievement[] {
  const done = growth(data);
  const counts = {
    tasks: data.tasks.filter((t) => t.doneOn).length,
    streak: longestStreak(done),
    flowers: [...done.values()].filter((n) => stage(n) === 4).length,
    focus: Math.floor(data.focus.reduce((sum, s) => sum + s.minutes, 0) / 60),
    workouts: data.workouts.length,
  };
  const goals: [Achievement['kind'], number[]][] = [
    ['tasks', [1, 10, 100, 500]],
    ['streak', [3, 7, 30]],
    ['flowers', [1, 10, 50]],
    ['focus', [1, 10, 50]],
    ['workouts', [1, 20]],
  ];
  return goals.flatMap(([kind, list]) =>
    list.map((goal) => ({ id: `${kind}-${goal}`, kind, goal, now: Math.min(goal, counts[kind]) })),
  );
}

export const caloriesOn = (data: Data, day: Day) =>
  data.meals.filter((m) => m.day === day).reduce((sum, m) => sum + m.calories, 0);

export function workoutsThisWeek(data: Data, now: Day = today()): number {
  const first = startOfWeek(now);
  return data.workouts.filter((w) => w.day >= first && w.day <= addDays(first, 6)).length;
}
