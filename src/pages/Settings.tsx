import { X } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { translate, useText, type Key } from '../i18n';
import { today } from '../lib/dates';
import { COLORS, newId, readData, type Category, type Settings as SettingsData } from '../lib/model';
import { change, useData } from '../lib/store';

type NumberSetting = 'focusMinutes' | 'breakMinutes' | 'calorieGoal' | 'workoutGoal';

export function Settings() {
  const { t } = useText();
  const data = useData();
  const { settings, categories } = data;
  const file = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState(false);

  const set = (fields: Partial<SettingsData>) => change((d) => ({ ...d, settings: { ...d.settings, ...fields } }));
  const setCategory = (id: string, fields: Partial<Category>) =>
    change((d) => ({ ...d, categories: d.categories.map((c) => (c.id === id ? { ...c, ...fields } : c)) }));

  const addCategory = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const name = String(new FormData(form).get('name')).trim();
    const color = COLORS.find((c) => !categories.some((x) => x.color === c)) ?? COLORS[categories.length % COLORS.length];
    if (name) change((d) => ({ ...d, categories: [...d.categories, { id: newId(), name, color }] }));
    form.reset();
  };

  const removeCategory = (category: Category) =>
    change(
      (d) => ({
        ...d,
        categories: d.categories.filter((c) => c.id !== category.id),
        tasks: d.tasks.map((x) => (x.category === category.id ? { ...x, category: null } : x)),
      }),
      t('deleted', { name: category.name }),
    );

  const saveCopy = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const link = Object.assign(document.createElement('a'), { href: url, download: `taskblossom-${today()}.json` });
    link.click();
    URL.revokeObjectURL(url);
  };

  const openCopy = async (chosen: File | undefined) => {
    if (!chosen) return;
    const copy = readData(await chosen.text());
    setProblem(!copy);
    if (copy) change(() => copy, translate(copy.settings.language, 'copyOpened'));
    if (file.current) file.current.value = '';
  };

  const number = (name: NumberSetting, min: number, max: number) => (
    <label className="row">
      {t(name as Key)}
      <input
        type="number"
        min={min}
        max={max}
        key={settings[name]}
        defaultValue={settings[name]}
        onBlur={(e) => {
          const value = Math.round(Number(e.target.value));
          if (value >= min && value <= max) set({ [name]: value });
          else e.target.value = String(settings[name]);
        }}
      />
    </label>
  );

  return (
    <div className="settings">
      <h1>{t('settings')}</h1>
      <section>
        <label className="row">
          {t('language')}
          <select value={settings.language} onChange={(e) => set({ language: e.target.value as 'en' | 'he' })}>
            <option value="en">English</option>
            <option value="he">עברית</option>
          </select>
        </label>
        <label className="row">
          {t('theme')}
          <select value={settings.theme} onChange={(e) => set({ theme: e.target.value as SettingsData['theme'] })}>
            {(['system', 'light', 'dark'] as const).map((x) => (
              <option key={x} value={x}>
                {t(x)}
              </option>
            ))}
          </select>
        </label>
      </section>
      <section>
        <h2>{t('timer')}</h2>
        {number('focusMinutes', 1, 180)}
        {number('breakMinutes', 1, 60)}
        <label className="row">
          {t('sound')}
          <input type="checkbox" checked={settings.sound} onChange={(e) => set({ sound: e.target.checked })} />
        </label>
      </section>
      <section>
        <h2>{t('goals')}</h2>
        {number('calorieGoal', 500, 10000)}
        {number('workoutGoal', 1, 14)}
      </section>
      <section>
        <h2>{t('categories')}</h2>
        {categories.map((c) => (
          <div className="row category" key={c.id}>
            <input
              type="color"
              value={c.color}
              aria-label={t('color', { name: c.name })}
              onChange={(e) => setCategory(c.id, { color: e.target.value })}
            />
            <input
              defaultValue={c.name}
              aria-label={t('category')}
              onBlur={(e) => {
                const name = e.target.value.trim();
                if (name && name !== c.name) setCategory(c.id, { name });
                else e.target.value = c.name;
              }}
            />
            <button className="icon" aria-label={t('deleteNamed', { name: c.name })} onClick={() => removeCategory(c)}>
              <X />
            </button>
          </div>
        ))}
        <form className="row category" onSubmit={addCategory}>
          <input name="name" aria-label={t('newCategory')} placeholder={t('newCategory')} required />
          <button>{t('addCategory')}</button>
        </form>
      </section>
      <section>
        <h2>{t('yourData')}</h2>
        <p>{t('yourDataHint')}</p>
        <div className="buttons">
          <button onClick={saveCopy}>{t('saveCopy')}</button>
          <button onClick={() => file.current?.click()}>{t('openCopy')}</button>
          <input ref={file} type="file" accept=".json" hidden onChange={(e) => openCopy(e.target.files?.[0])} />
        </div>
        {problem && (
          <p className="warning" role="alert">
            {t('badCopy')}
          </p>
        )}
      </section>
    </div>
  );
}
