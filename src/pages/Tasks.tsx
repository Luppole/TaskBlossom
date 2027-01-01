import { useState } from 'react';
import { QuickAdd } from '../components/QuickAdd';
import { TaskList } from '../components/TaskList';
import { useText } from '../i18n';
import { addDays, today } from '../lib/dates';
import { byUrgency } from '../lib/model';
import { useData } from '../lib/store';

type Show = 'open' | 'done' | 'all';

export function Tasks() {
  const { t } = useText();
  const { tasks, categories } = useData();
  const [show, setShow] = useState<Show>('open');
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  const now = today();
  const words = query.trim().toLowerCase();

  const found = tasks
    .filter((x) => show === 'all' || (show === 'done') === (x.doneOn !== null))
    .filter((x) => !category || x.category === category)
    .filter((x) => !words || `${x.title} ${x.notes}`.toLowerCase().includes(words));

  const open = found.filter((x) => !x.doneOn).sort(byUrgency);
  const groups = [
    { name: t('overdue'), tasks: open.filter((x) => x.due && x.due < now) },
    { name: t('today'), tasks: open.filter((x) => x.due === now) },
    { name: t('nextDays'), tasks: open.filter((x) => x.due && x.due > now && x.due <= addDays(now, 7)) },
    { name: t('later'), tasks: open.filter((x) => x.due && x.due > addDays(now, 7)) },
    { name: t('noDay'), tasks: open.filter((x) => !x.due) },
    { name: t('done'), tasks: found.filter((x) => x.doneOn).sort((a, b) => b.doneOn!.localeCompare(a.doneOn!)) },
  ].filter((group) => group.tasks.length > 0);

  return (
    <>
      <h1>{t('tasks')}</h1>
      <QuickAdd />
      <div className="filters">
        <input type="search" value={query} aria-label={t('search')} placeholder={t('search')} onChange={(e) => setQuery(e.target.value)} />
        <select value={category} aria-label={t('category')} onChange={(e) => setCategory(e.target.value)}>
          <option value="">{t('allCategories')}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <div className="choice" role="group">
          {(['open', 'done', 'all'] as const).map((x) => (
            <button key={x} aria-pressed={show === x} onClick={() => setShow(x)}>
              {t(x)}
            </button>
          ))}
        </div>
      </div>
      {groups.map((group) => (
        <section key={group.name}>
          <h2>{group.name}</h2>
          <TaskList tasks={group.tasks} />
        </section>
      ))}
      {groups.length === 0 &&
        (tasks.length === 0 ? (
          <div className="empty">
            <p>{t('noTasks')}</p>
            <p>{t('noTasksHint')}</p>
          </div>
        ) : (
          <div className="empty">
            <p>{t('noMatch')}</p>
            <button
              onClick={() => {
                setQuery('');
                setCategory('');
                setShow('all');
              }}
            >
              {t('clearFilters')}
            </button>
          </div>
        ))}
    </>
  );
}
