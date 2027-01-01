import { Plus } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useText } from '../i18n';
import type { Day } from '../lib/dates';
import { newTask } from '../lib/model';
import { readQuickAdd } from '../lib/quickAdd';
import { change, useData } from '../lib/store';

/** The line at the top of a page. It shows what it understood before the task is added. */
export function QuickAdd({ day = null }: { day?: Day | null }) {
  const { t, near } = useText();
  const { categories } = useData();
  const [line, setLine] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const read = line.trim() ? readQuickAdd(line, categories) : null;
  const category = categories.find((c) => c.id === read?.category);

  useEffect(() => {
    const focus = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLElement && event.target.closest('input, textarea, select, dialog');
      if (event.key !== 'n' || typing || event.ctrlKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      input.current?.focus();
    };
    window.addEventListener('keydown', focus);
    return () => window.removeEventListener('keydown', focus);
  }, []);

  const add = (event: FormEvent) => {
    event.preventDefault();
    if (!read?.title) return;
    change((data) => ({ ...data, tasks: [...data.tasks, newTask({ due: day, ...read })] }));
    setLine('');
  };

  const understood = read && [
    read.due && near(read.due),
    read.repeat && t(read.repeat),
    read.priority && `${t('priority')}: ${t(read.priority)}`,
    category?.name,
  ].filter(Boolean);

  return (
    <form className="quick-add" onSubmit={add}>
      <input
        ref={input}
        value={line}
        aria-label={t('addLabel')}
        placeholder={t('addPlaceholder')}
        onChange={(e) => setLine(e.target.value)}
        dir={line ? 'auto' : undefined}
      />
      <button className="primary">
        <Plus />
        <span>{t('add')}</span>
      </button>
      <p className="understood" aria-live="polite">
        {understood && understood.length > 0 && understood.join(' · ')}
      </p>
    </form>
  );
}
