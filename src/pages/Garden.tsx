import { Check } from 'lucide-react';
import { Flower } from '../components/Flower';
import { useText, type Key } from '../i18n';
import { addDays, fromDay, startOfWeek, today } from '../lib/dates';
import { achievements, growth, longestStreak, stage, streak, type Achievement } from '../lib/stats';
import { useData } from '../lib/store';

const WEEKS = 6;

const TEXT: Record<Achievement['kind'], [Key, Key]> = {
  tasks: ['achievementTasks1', 'achievementTasks'],
  streak: ['achievementStreak', 'achievementStreak'],
  flowers: ['achievementFlowers1', 'achievementFlowers'],
  focus: ['achievementFocus1', 'achievementFocus'],
  workouts: ['achievementWorkouts1', 'achievementWorkouts'],
};

export function Garden() {
  const { t, date } = useText();
  const data = useData();
  const grown = growth(data);
  const now = today();
  const first = addDays(startOfWeek(now), -7 * (WEEKS - 1));
  const days = Array.from({ length: WEEKS * 7 }, (_, i) => addDays(first, i));
  const facts: [Key, number][] = [
    ['currentStreak', streak(grown, now)],
    ['bestStreak', longestStreak(grown)],
    ['flowers', [...grown.values()].filter((n) => stage(n) === 4).length],
    ['tasksDone', data.tasks.filter((x) => x.doneOn).length],
  ];

  return (
    <>
      <h1>{t('garden')}</h1>
      <p>{t('gardenIntro')}</p>
      <div className="garden">
        {days.slice(0, 7).map((day) => (
          <span key={day} className="weekday">
            {date(day, { weekday: 'short' })}
          </span>
        ))}
        {days.map((day) => {
          const count = grown.get(day) ?? 0;
          const label = t('gardenDay', { day: date(day, { month: 'short', day: 'numeric' }), n: count });
          return day > now ? (
            <span key={day} className="plot" />
          ) : (
            <span key={day} className={`plot ${day === now ? 'now' : ''}`} role="img" aria-label={label} title={label}>
              <Flower stage={stage(count)} seed={fromDay(day).getDate() + fromDay(day).getMonth()} />
            </span>
          );
        })}
      </div>
      <dl className="facts">
        {facts.map(([name, value]) => (
          <div key={name}>
            <dt>{t(name)}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <h2>{t('achievements')}</h2>
      <ul className="achievements">
        {achievements(data).map((a) => {
          const reached = a.now >= a.goal;
          return (
            <li key={a.id} className={reached ? 'reached' : ''}>
              <span>{t(TEXT[a.kind][a.goal === 1 ? 0 : 1], { n: a.goal })}</span>
              {reached ? (
                <Check aria-label={t('done')} />
              ) : (
                <>
                  <small>
                    {a.now}/{a.goal}
                  </small>
                  <progress value={a.now} max={a.goal} aria-hidden="true" />
                </>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
