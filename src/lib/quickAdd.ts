import { addDays, fromDay, today, type Day } from './dates';
import type { Category, Priority, Repeat, Task } from './model';

const DAYS: Record<string, number> = { today: 0, tomorrow: 1, היום: 0, מחר: 1, מחרתיים: 2 };

const WEEKDAYS = [
  ['sunday', 'ראשון'],
  ['monday', 'שני'],
  ['tuesday', 'שלישי'],
  ['wednesday', 'רביעי'],
  ['thursday', 'חמישי'],
  ['friday', 'שישי'],
  ['saturday', 'שבת'],
];

const PRIORITIES: Record<string, Priority> = {
  '!high': 'high',
  '!medium': 'medium',
  '!low': 'low',
  '!גבוהה': 'high',
  '!בינונית': 'medium',
  '!נמוכה': 'low',
};

const REPEATS: Record<string, Repeat> = {
  daily: 'daily',
  weekly: 'weekly',
  monthly: 'monthly',
  'כל-יום': 'daily',
  'כל-שבוע': 'weekly',
  'כל-חודש': 'monthly',
};

/**
 * Reads a line like "Call the dentist tomorrow !high #health".
 * A day or a repeat only counts at the end, so "Plan Monday meeting" keeps its name.
 */
export function readQuickAdd(
  line: string,
  categories: Category[],
  now: Day = today(),
): Pick<Task, 'title'> & Partial<Task> {
  const found: Partial<Task> = {};
  let words = line.trim().split(/\s+/);

  words = words.filter((word) => {
    const lower = word.toLowerCase();
    if (PRIORITIES[lower]) {
      found.priority = PRIORITIES[lower];
      return false;
    }
    if (word.length > 1 && word.startsWith('#')) {
      const name = lower.slice(1).replaceAll('-', ' ');
      const category = categories.find((c) => c.name.toLowerCase() === name);
      if (category) found.category = category.id;
      return !category;
    }
    return true;
  });

  while (words.length > 1) {
    const last = words[words.length - 1].toLowerCase();
    const weekday = WEEKDAYS.findIndex(([en, he]) => last === en || last === `ב${he}` || (he === 'שבת' && last === he));
    if (found.repeat === undefined && last in REPEATS) found.repeat = REPEATS[last];
    else if (found.due === undefined && last in DAYS) found.due = addDays(now, DAYS[last]);
    else if (found.due === undefined && weekday >= 0) found.due = addDays(now, ((weekday - fromDay(now).getDay() + 6) % 7) + 1);
    else break;
    words.pop();
    if (words.length > 1 && words[words.length - 1].toLowerCase() === 'on') words.pop();
  }

  if (found.repeat && !found.due) found.due = now;
  return { ...found, title: words.join(' ') };
}
