import { Check, ListChecks, Repeat, Timer } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useText } from '../i18n';
import { today } from '../lib/dates';
import { toggleTask, type Task } from '../lib/model';
import { change, useData } from '../lib/store';
import { TaskEditor } from './TaskEditor';

interface Props {
  tasks: Task[];
  /** Leave out the day where the heading already says it. */
  showDay?: boolean;
}

export function TaskList({ tasks, showDay = true }: Props) {
  const [editing, setEditing] = useState<Task | null>(null);
  return (
    <>
      <ul className="tasks">
        {tasks.map((task) => (
          <TaskRow key={task.id} task={task} showDay={showDay} onEdit={() => setEditing(task)} />
        ))}
      </ul>
      {editing && <TaskEditor task={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

function TaskRow({ task, showDay, onEdit }: { task: Task; showDay: boolean; onEdit: () => void }) {
  const { t, near } = useText();
  const category = useData().categories.find((c) => c.id === task.category);
  const done = task.doneOn !== null;
  const late = !done && task.due !== null && task.due < today();
  const stepsDone = task.steps.filter((s) => s.done).length;

  return (
    <li className={`task ${done ? 'done' : ''}`}>
      <button
        className={`check ${task.priority}`}
        role="checkbox"
        aria-checked={done}
        aria-label={t(done ? 'reopen' : 'finish', { name: task.title })}
        onClick={() => change((data) => toggleTask(data, task.id))}
      >
        {done && <Check />}
      </button>
      <button className="task-text" aria-label={t('edit', { name: task.title })} onClick={onEdit}>
        <span className="task-title" dir="auto">
          {task.title}
        </span>
        <span className="task-info">
          {showDay && task.due && <span className={late ? 'late' : ''}>{near(task.due)}</span>}
          {task.priority === 'high' && !done && <span className="late">{t('high')}</span>}
          {category && (
            <span>
              <i className="dot" style={{ background: category.color }} />
              {category.name}
            </span>
          )}
          {task.steps.length > 0 && (
            <span>
              <ListChecks />
              {stepsDone}/{task.steps.length}
            </span>
          )}
          {task.repeat !== 'never' && (
            <span>
              <Repeat />
              {t(task.repeat)}
            </span>
          )}
        </span>
      </button>
      {!done && (
        <Link className="icon" to={`/focus?task=${task.id}`} aria-label={t('startFocus', { name: task.title })}>
          <Timer />
        </Link>
      )}
    </li>
  );
}
