import { CalendarDays, Flower2, HeartPulse, ListTodo, Settings, Sun, Timer, X } from 'lucide-react';
import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useText } from '../i18n';
import { dismissUndo, undo, useStore } from '../lib/store';

const PAGES = [
  ['/', 'today', Sun],
  ['/tasks', 'tasks', ListTodo],
  ['/calendar', 'calendar', CalendarDays],
  ['/focus', 'focus', Timer],
  ['/garden', 'garden', Flower2],
  ['/health', 'health', HeartPulse],
  ['/settings', 'settings', Settings],
] as const;

export function Shell() {
  const { data, undo: offer, failed } = useStore();
  const { t, language } = useText();
  const { pathname } = useLocation();
  const { theme } = data.settings;

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'he' ? 'rtl' : 'ltr';
    document.documentElement.dataset.theme = theme;
  }, [language, theme]);

  useEffect(() => {
    const page = PAGES.find(([path]) => path === pathname);
    document.title = page ? `${t(page[1])} · TaskBlossom` : 'TaskBlossom';
    window.scrollTo(0, 0);
  }, [pathname, t]);

  useEffect(() => {
    if (!offer) return;
    const timer = setTimeout(dismissUndo, 8000);
    return () => clearTimeout(timer);
  }, [offer]);

  return (
    <div className="shell">
      <nav>
        <span className="brand">
          <img src="/icon.svg" alt="" />
          TaskBlossom
        </span>
        {PAGES.map(([path, name, Icon]) => (
          <NavLink key={path} to={path} end>
            <Icon aria-hidden="true" />
            <span>{t(name)}</span>
          </NavLink>
        ))}
      </nav>
      <main>
        {failed && (
          <p className="warning" role="alert">
            {t('notSaved')}
          </p>
        )}
        <Outlet />
      </main>
      <div className="toasts" role="status">
        {offer && (
          <div className="toast">
            <span>{offer.text}</span>
            <button onClick={undo}>{t('undo')}</button>
            <button className="icon" aria-label={t('close')} onClick={dismissUndo}>
              <X />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
