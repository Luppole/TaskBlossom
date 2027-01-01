import { useMemo } from 'react';
import { addDays, fromDay, today, type Day } from '../lib/dates';
import { useData } from '../lib/store';
import { en, type Key } from './en';
import { he } from './he';

export type { Key };

export function translate(language: 'en' | 'he', key: Key, values: Record<string, string | number> = {}): string {
  return (language === 'he' ? he : en)[key].replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ''));
}

/** The texts and the dates in the chosen language. */
export function useText() {
  const { language } = useData().settings;
  return useMemo(() => {
    const t = (key: Key, values?: Record<string, string | number>) => translate(language, key, values);
    const date = (day: Day, options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(language === 'he' ? 'he-IL' : 'en-US', options).format(fromDay(day));
    /** Today, tomorrow, a weekday in the next week, or the date. */
    const near = (day: Day) => {
      const now = today();
      if (day === now) return t('today');
      if (day === addDays(now, 1)) return t('tomorrow');
      if (day === addDays(now, -1)) return t('yesterday');
      if (day > now && day < addDays(now, 7)) return date(day, { weekday: 'long' });
      const sameYear = day.slice(0, 4) === now.slice(0, 4);
      return date(day, { month: 'short', day: 'numeric', ...(sameYear ? {} : { year: 'numeric' }) });
    };
    return { t, date, near, language };
  }, [language]);
}
