import type { Key } from '../i18n';
import type { Data, Task } from '../lib/model';
import { change } from '../lib/store';

type Translate = (key: Key, values?: Record<string, string | number>) => string;

export const deleteTask = (task: Task, t: Translate) =>
  change((data) => ({ ...data, tasks: data.tasks.filter((x) => x.id !== task.id) }), t('deleted', { name: task.title }));

/** Removes a meal or a workout. */
export const deleteFrom = (list: 'meals' | 'workouts', item: { id: string; name: string }, t: Translate) =>
  change(
    (data): Data => ({ ...data, [list]: (data[list] as { id: string }[]).filter((x) => x.id !== item.id) }),
    t('deleted', { name: item.name }),
  );
