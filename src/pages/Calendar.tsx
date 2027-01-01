import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { QuickAdd } from '../components/QuickAdd';
import { TaskList } from '../components/TaskList';
import { Week } from '../components/Week';
import { useText } from '../i18n';
import { addDays, addMonths, fromDay, monthGrid, startOfWeek, today } from '../lib/dates';
import { byUrgency, type Task } from '../lib/model';
import { useData } from '../lib/store';

export function Calendar() {
  const { t, date, near } = useText();
  const { tasks, categories } = useData();
  const [day, setDay] = useState(today());
  // In the address, so that going back and bookmarks keep the view.
  const [params, setParams] = useSearchParams();
  const week = params.get('view') === 'week';
  const step = (count: number) => setDay(week ? addDays(day, count * 7) : addMonths(day, count));
  const days = monthGrid(day);
  // A finished task stays on its day, or on the day it was finished when it had none.
  const on = (x: string) => tasks.filter((task) => (task.due ?? task.doneOn) === x).sort(order);
  const chosen = on(day);

  return (
    <>
      <header className="heading calendar-head">
        <h1>{date(week ? addDays(startOfWeek(day), 3) : day, { month: 'long', year: 'numeric' })}</h1>
        <div className="pager">
          <div className="choice">
            {([false, true] as const).map((x) => (
              <button key={String(x)} aria-pressed={week === x} onClick={() => setParams(x ? { view: 'week' } : {}, { replace: true })}>
                {t(x ? 'weekView' : 'monthView')}
              </button>
            ))}
          </div>
          <button onClick={() => setDay(today())}>{t('today')}</button>
          <button className="icon flip" aria-label={t(week ? 'previousWeek' : 'previousMonth')} onClick={() => step(-1)}>
            <ChevronLeft />
          </button>
          <button className="icon flip" aria-label={t(week ? 'nextWeek' : 'nextMonth')} onClick={() => step(1)}>
            <ChevronRight />
          </button>
        </div>
      </header>
      {week ? (
        <Week day={day} />
      ) : (
        <>
          <div className="month">
            {days.slice(0, 7).map((x) => (
              <span key={x} className="weekday">
                {date(x, { weekday: 'short' })}
              </span>
            ))}
            {days.map((x) => {
              const list = on(x);
              return (
                <button
                  key={x}
                  className={`day ${x.slice(0, 7) === day.slice(0, 7) ? '' : 'other'} ${x === today() ? 'now' : ''}`}
                  aria-pressed={x === day}
                  aria-label={`${date(x, { weekday: 'long', month: 'long', day: 'numeric' })}, ${t('tasks')}: ${list.length}`}
                  onClick={() => setDay(x)}
                >
                  <b>{fromDay(x).getDate()}</b>
                  {list.slice(0, 2).map((task) => (
                    <span
                      key={task.id}
                      className={`entry ${task.doneOn ? 'done' : ''}`}
                      style={{ borderColor: categories.find((c) => c.id === task.category)?.color }}
                    >
                      {task.title}
                    </span>
                  ))}
                  {list.length > 2 && <span className="extra">{t('more', { n: list.length - 2 })}</span>}
                </button>
              );
            })}
          </div>
          <section>
            <h2>{near(day)}</h2>
            <QuickAdd day={day} />
            {chosen.length > 0 ? <TaskList tasks={chosen} showDay={false} /> : <p className="empty">{t('freeDay')}</p>}
          </section>
        </>
      )}
    </>
  );
}

const order = (a: Task, b: Task) => Number(a.doneOn !== null) - Number(b.doneOn !== null) || byUrgency(a, b);
