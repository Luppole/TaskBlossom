import { useEffect, useState, type DragEvent, type ReactNode } from 'react';
import { useText } from '../i18n';
import { today, type Day } from '../lib/dates';
import type { Task } from '../lib/model';
import { moveTask, weekPlan } from '../lib/plan';
import { change, useData } from '../lib/store';
import { TaskEditor } from './TaskEditor';

const DRAGGED = 'application/x-taskblossom';

/**
 * The week, to spread tasks over. A task is dragged to a day, or chosen first and then
 * the day, which also works with a keyboard and on a phone.
 */
export function Week({ day }: { day: Day }) {
  const { t, date, near } = useText();
  const { tasks } = useData();
  const [chosen, setChosen] = useState<string | null>(null);
  const [editing, setEditing] = useState<Task | null>(null);
  const now = today();
  const { days, waiting } = weekPlan(tasks, day, now);
  const moving = tasks.find((x) => x.id === chosen && !x.doneOn);

  useEffect(() => {
    if (!chosen) return;
    const cancel = (event: KeyboardEvent) => event.key === 'Escape' && setChosen(null);
    window.addEventListener('keydown', cancel);
    return () => window.removeEventListener('keydown', cancel);
  }, [chosen]);

  const move = (id: string, to: Day | null) => {
    const task = tasks.find((x) => x.id === id);
    setChosen(null);
    if (!task || task.due === to) return;
    const text = to ? t('movedTo', { name: task.title, day: near(to) }) : t('movedNoDay', { name: task.title });
    change((data) => moveTask(data, id, to), text);
  };

  const card = (task: Task) => (
    <PlanCard key={task.id} task={task} chosen={task.id === moving?.id} onChoose={setChosen} late={!!task.due && task.due < now} />
  );

  return (
    <>
      <p className="week-help" role="status">
        {moving ? t('weekWhere', { name: moving.title }) : t('weekHelp')}
      </p>
      {moving && (
        <div className="buttons">
          {moving.due && <button onClick={() => move(moving.id, null)}>{t('noDay')}</button>}
          <button onClick={() => setEditing(moving)}>{t('editTask')}</button>
          <button onClick={() => setChosen(null)}>{t('cancel')}</button>
        </div>
      )}
      <div className="week-plan">
        <div className="week">
          {days.map(({ day: x, open, done }) => (
            <Drop key={x} className={`plan-day ${x === now ? 'now' : ''} ${x < now ? 'past' : ''}`} onDrop={x < now ? undefined : (id) => move(id, x)}>
              <h2>
                {date(x, { weekday: 'short' })} <span>{date(x, { day: 'numeric', month: 'short' })}</span>
              </h2>
              {open.map(card)}
              {done.map((task) => (
                <p key={task.id} className="plan-done" dir="auto">
                  {task.title}
                </p>
              ))}
              {moving && moving.due !== x && x >= now && (
                <button className="plan-here" aria-label={t('moveTo', { day: date(x, { weekday: 'long' }) })} onClick={() => move(moving.id, x)}>
                  {t('moveHere')}
                </button>
              )}
            </Drop>
          ))}
        </div>
        <Drop className="plan-waiting" onDrop={(id) => move(id, null)}>
          <h2>{t('waiting')}</h2>
          {waiting.length > 0 ? <div className="plan-cards">{waiting.map(card)}</div> : <p className="empty">{t('nothingWaiting')}</p>}
        </Drop>
      </div>
      {editing && (
        <TaskEditor
          task={editing}
          onClose={() => {
            setEditing(null);
            setChosen(null);
          }}
        />
      )}
    </>
  );
}

function PlanCard({ task, chosen, late, onChoose }: { task: Task; chosen: boolean; late: boolean; onChoose: (id: string | null) => void }) {
  const { near } = useText();
  const category = useData().categories.find((c) => c.id === task.category);
  return (
    <button
      className="plan-card"
      draggable
      aria-pressed={chosen}
      style={{ borderInlineStartColor: category?.color }}
      onClick={() => onChoose(chosen ? null : task.id)}
      onDragStart={(event) => {
        event.dataTransfer.setData(DRAGGED, task.id);
        event.dataTransfer.effectAllowed = 'move';
      }}
    >
      <span dir="auto">{task.title}</span>
      {late && task.due && <span className="late">{near(task.due)}</span>}
    </button>
  );
}

function Drop({ className, onDrop, children }: { className: string; onDrop?: (id: string) => void; children: ReactNode }) {
  const [over, setOver] = useState(false);
  const accepts = (event: DragEvent) => onDrop && event.dataTransfer.types.includes(DRAGGED);
  return (
    <section
      className={`${className} ${over ? 'over' : ''}`}
      onDragOver={(event) => {
        if (!accepts(event)) return;
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
      }}
      onDrop={(event) => {
        setOver(false);
        if (!accepts(event)) return;
        event.preventDefault();
        onDrop?.(event.dataTransfer.getData(DRAGGED));
      }}
    >
      {children}
    </section>
  );
}
