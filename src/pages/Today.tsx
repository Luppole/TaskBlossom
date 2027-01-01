import { Flower } from '../components/Flower';
import { QuickAdd } from '../components/QuickAdd';
import { TaskList } from '../components/TaskList';
import { useText } from '../i18n';
import { addDays, fromDay, today } from '../lib/dates';
import { byUrgency } from '../lib/model';
import { growth, stage, streak } from '../lib/stats';
import { change, useData } from '../lib/store';

export function Today() {
  const { t, date } = useText();
  const data = useData();
  const now = today();
  const open = data.tasks.filter((x) => !x.doneOn).sort(byUrgency);
  const overdue = open.filter((x) => x.due && x.due < now);
  const planned = open.filter((x) => x.due === now);
  const soon = open.filter((x) => x.due && x.due > now && x.due <= addDays(now, 7));
  const done = data.tasks.filter((x) => x.doneOn === now);
  const grown = growth(data);
  const days = streak(grown, now);
  const all = overdue.length + planned.length + done.length;

  return (
    <>
      <header className="today">
        <div>
          <h1>{date(now, { weekday: 'long', month: 'long', day: 'numeric' })}</h1>
          <p>
            {all > 0 && <>{t('doneOf', { n: done.length, all })} · </>}
            {days === 0 ? t('noStreak') : days === 1 ? t('streakDay') : t('streakDays', { n: days })}
          </p>
        </div>
        <Flower stage={stage(grown.get(now) ?? 0)} seed={fromDay(now).getDate()} />
      </header>
      <QuickAdd day={now} />

      {overdue.length > 0 && (
        <section>
          <div className="heading">
            <h2>{t('overdue')}</h2>
            <button
              className="link"
              onClick={() =>
                change((d) => ({
                  ...d,
                  tasks: d.tasks.map((x) => (!x.doneOn && x.due && x.due < now ? { ...x, due: now } : x)),
                }))
              }
            >
              {t('moveToToday')}
            </button>
          </div>
          <TaskList tasks={overdue} />
        </section>
      )}
      <section>
        <h2>{t('today')}</h2>
        {planned.length > 0 ? (
          <TaskList tasks={planned} showDay={false} />
        ) : (
          <div className="empty">
            <p>{t(done.length > 0 && overdue.length === 0 ? 'allDone' : 'nothingToday')}</p>
            {done.length === 0 && <p>{t('nothingTodayHint')}</p>}
          </div>
        )}
      </section>
      {soon.length > 0 && (
        <section>
          <h2>{t('nextDays')}</h2>
          <TaskList tasks={soon} />
        </section>
      )}
      {done.length > 0 && (
        <section>
          <h2>{t('doneToday')}</h2>
          <TaskList tasks={done} showDay={false} />
        </section>
      )}
    </>
  );
}
