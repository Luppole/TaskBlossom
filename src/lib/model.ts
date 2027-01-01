import { addDays, addMonths, today, type Day } from './dates';

export type Priority = 'high' | 'medium' | 'low';
export type Repeat = 'never' | 'daily' | 'weekly' | 'monthly';

export interface Step {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  notes: string;
  due: Day | null;
  priority: Priority;
  category: string | null;
  repeat: Repeat;
  steps: Step[];
  createdOn: Day;
  doneOn: Day | null;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export type MealKind = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface Meal {
  id: string;
  day: Day;
  kind: MealKind;
  name: string;
  calories: number;
}

export interface Workout {
  id: string;
  day: Day;
  name: string;
  minutes: number;
}

export interface FocusSession {
  id: string;
  day: Day;
  minutes: number;
  task: string | null;
}

export interface Settings {
  language: 'en' | 'he';
  theme: 'system' | 'light' | 'dark';
  focusMinutes: number;
  breakMinutes: number;
  calorieGoal: number;
  workoutGoal: number;
  sound: boolean;
}

export interface Data {
  version: 1;
  tasks: Task[];
  categories: Category[];
  meals: Meal[];
  workouts: Workout[];
  /** Kilograms by day. */
  weight: Record<Day, number>;
  focus: FocusSession[];
  settings: Settings;
}

export const COLORS = ['#3b76c4', '#c2527a', '#2f8a5b', '#b7791f', '#7a5bbf', '#c0562f', '#2b8a94', '#6b7280'];

export const newId = () => crypto.randomUUID();

export function emptyData(language: Settings['language'] = 'en'): Data {
  const names = language === 'he' ? ['עבודה', 'אישי', 'בריאות', 'לימודים'] : ['Work', 'Personal', 'Health', 'Learning'];
  return {
    version: 1,
    tasks: [],
    categories: names.map((name, i) => ({ id: newId(), name, color: COLORS[i] })),
    meals: [],
    workouts: [],
    weight: {},
    focus: [],
    settings: {
      language,
      theme: 'system',
      focusMinutes: 25,
      breakMinutes: 5,
      calorieGoal: 2000,
      workoutGoal: 3,
      sound: true,
    },
  };
}

export function newTask(fields: Partial<Task> & { title: string }, now: Day = today()): Task {
  return {
    id: newId(),
    notes: '',
    due: null,
    priority: 'medium',
    category: null,
    repeat: 'never',
    steps: [],
    createdOn: now,
    doneOn: null,
    ...fields,
  };
}

/** The first day after today that fits the repeat, so a late task doesn't come back late. */
export function nextDue(task: Task, now: Day = today()): Day | null {
  if (task.repeat === 'never') return null;
  const start = task.due ?? now;
  for (let i = 1; ; i++) {
    const next =
      task.repeat === 'daily' ? addDays(start, i) : task.repeat === 'weekly' ? addDays(start, i * 7) : addMonths(start, i);
    if (next > now) return next;
  }
}

/** Finishes a task or opens it again. A repeating task leaves a new one for the next time. */
export function toggleTask(data: Data, id: string, now: Day = today()): Data {
  const task = data.tasks.find((t) => t.id === id);
  if (!task) return data;
  const open = task.doneOn !== null;
  // The repeat moves on to the new task, so finishing twice can't make two copies.
  const tasks = data.tasks.map((t) =>
    t.id === id ? { ...t, doneOn: open ? null : now, repeat: open ? t.repeat : ('never' as const) } : t,
  );
  if (!open && task.repeat !== 'never') {
    tasks.push({
      ...task,
      id: newId(),
      due: nextDue(task, now),
      steps: task.steps.map((s) => ({ ...s, done: false })),
      createdOn: now,
    });
  }
  return { ...data, tasks };
}

const RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

/** By day, then by priority. Tasks without a day come last. */
export const byUrgency = (a: Task, b: Task) =>
  (a.due ?? '9999').localeCompare(b.due ?? '9999') ||
  RANK[a.priority] - RANK[b.priority] ||
  a.createdOn.localeCompare(b.createdOn);

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Reads saved or imported data. Returns null when it is something else. */
export function readData(text: string): Data | null {
  try {
    const value: unknown = JSON.parse(text);
    if (!isObject(value) || value.version !== 1 || !Array.isArray(value.tasks)) return null;
    const empty = emptyData();
    const list = <T,>(key: keyof Data, fallback: T[]): T[] => {
      const found = value[key];
      return Array.isArray(found) ? (found.filter((x) => isObject(x) && typeof x.id === 'string') as T[]) : fallback;
    };
    return {
      version: 1,
      tasks: list<Task>('tasks', [])
        .filter((t) => typeof t.title === 'string')
        .map((t) => ({ ...newTask({ title: t.title }), ...t, steps: Array.isArray(t.steps) ? t.steps : [] })),
      categories: list<Category>('categories', empty.categories),
      meals: list<Meal>('meals', []),
      workouts: list<Workout>('workouts', []),
      weight: isObject(value.weight) ? (value.weight as Data['weight']) : {},
      focus: list<FocusSession>('focus', []),
      settings: { ...empty.settings, ...(isObject(value.settings) ? value.settings : {}) },
    };
  } catch {
    return null;
  }
}
