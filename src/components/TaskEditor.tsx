import { Plus, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useText } from '../i18n';
import { newId, type Priority, type Repeat, type Task } from '../lib/model';
import { change, useData } from '../lib/store';
import { deleteTask } from './actions';
import { Dialog } from './Dialog';

export function TaskEditor({ task, onClose }: { task: Task; onClose: () => void }) {
  const { t } = useText();
  const { categories, tasks } = useData();
  const [draft, setDraft] = useState(task);
  const [step, setStep] = useState('');
  const exists = tasks.some((x) => x.id === task.id);
  const set = (fields: Partial<Task>) => setDraft((old) => ({ ...old, ...fields }));

  const withStep = () =>
    step.trim() ? [...draft.steps, { id: newId(), title: step.trim(), done: false }] : draft.steps;

  const save = (event: FormEvent) => {
    event.preventDefault();
    // A step that is typed but not added yet is still meant to be there.
    const saved = { ...draft, title: draft.title.trim(), steps: withStep() };
    if (!saved.title) return;
    change((data) => ({
      ...data,
      tasks: exists ? data.tasks.map((x) => (x.id === task.id ? saved : x)) : [...data.tasks, saved],
    }));
    onClose();
  };

  return (
    <Dialog title={exists ? t('edit', { name: task.title }) : t('add')} onClose={onClose}>
      <form className="editor" onSubmit={save}>
        <label className="field">
          {t('title')}
          <input value={draft.title} onChange={(e) => set({ title: e.target.value })} autoFocus required />
        </label>
        <div className="fields">
          <label className="field">
            {t('due')}
            <input type="date" value={draft.due ?? ''} onChange={(e) => set({ due: e.target.value || null })} />
          </label>
          <label className="field">
            {t('repeat')}
            <select value={draft.repeat} onChange={(e) => set({ repeat: e.target.value as Repeat })}>
              {(['never', 'daily', 'weekly', 'monthly'] as const).map((x) => (
                <option key={x} value={x}>
                  {t(x)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {t('priority')}
            <select value={draft.priority} onChange={(e) => set({ priority: e.target.value as Priority })}>
              {(['high', 'medium', 'low'] as const).map((x) => (
                <option key={x} value={x}>
                  {t(x)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {t('category')}
            <select value={draft.category ?? ''} onChange={(e) => set({ category: e.target.value || null })}>
              <option value="">{t('none')}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <fieldset>
          <legend>{t('steps')}</legend>
          {draft.steps.map((s) => (
            <div className="step" key={s.id}>
              <label>
                <input
                  type="checkbox"
                  checked={s.done}
                  onChange={() =>
                    set({ steps: draft.steps.map((x) => (x.id === s.id ? { ...x, done: !x.done } : x)) })
                  }
                />
                {s.title}
              </label>
              <button
                type="button"
                className="icon"
                aria-label={t('removeStep', { name: s.title })}
                onClick={() => set({ steps: draft.steps.filter((x) => x.id !== s.id) })}
              >
                <X />
              </button>
            </div>
          ))}
          <div className="step">
            <input
              value={step}
              aria-label={t('addStep')}
              placeholder={t('addStep')}
              onChange={(e) => setStep(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' || !step.trim()) return;
                e.preventDefault();
                set({ steps: withStep() });
                setStep('');
              }}
            />
            <button
              type="button"
              className="icon"
              aria-label={t('addStep')}
              onClick={() => {
                set({ steps: withStep() });
                setStep('');
              }}
            >
              <Plus />
            </button>
          </div>
        </fieldset>
        <label className="field">
          {t('notes')}
          <textarea rows={3} value={draft.notes} onChange={(e) => set({ notes: e.target.value })} />
        </label>
        <footer>
          {exists && (
            <button
              type="button"
              className="danger"
              onClick={() => {
                deleteTask(task, t);
                onClose();
              }}
            >
              {t('delete')}
            </button>
          )}
          <button type="button" onClick={onClose}>
            {t('cancel')}
          </button>
          <button className="primary">{t('save')}</button>
        </footer>
      </form>
    </Dialog>
  );
}
