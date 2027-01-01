/** A day as "2027-01-31", in the time zone of the user. Days in this form sort correctly as text. */
export type Day = string;

const two = (n: number) => String(n).padStart(2, '0');

export const toDay = (date: Date): Day =>
  `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;

/** Noon, so a change to summer time never moves it to another day. */
export function fromDay(day: Day): Date {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date, 12);
}

export const today = (): Day => toDay(new Date());

export function addDays(day: Day, count: number): Day {
  const date = fromDay(day);
  date.setDate(date.getDate() + count);
  return toDay(date);
}

/** The same date in another month, or the last day when that month is shorter. */
export function addMonths(day: Day, count: number): Day {
  const date = fromDay(day);
  const wanted = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + count);
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(wanted, last));
  return toDay(date);
}

export const startOfWeek = (day: Day): Day => addDays(day, -fromDay(day).getDay());

/** Full weeks, from Sunday to Saturday, that cover the month of a day. */
export function monthGrid(day: Day): Day[] {
  const first = startOfWeek(`${day.slice(0, 7)}-01`);
  const days: Day[] = [];
  for (let d = first; d.slice(0, 7) <= day.slice(0, 7) || days.length % 7 !== 0; d = addDays(d, 1)) days.push(d);
  return days;
}
