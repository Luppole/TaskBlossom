import '@fontsource-variable/rubik';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Shell } from './components/Shell';
import { useText } from './i18n';
import './index.css';
import { Calendar } from './pages/Calendar';
import { Focus } from './pages/Focus';
import { Garden } from './pages/Garden';
import { Health } from './pages/Health';
import { Settings } from './pages/Settings';
import { Tasks } from './pages/Tasks';
import { Today } from './pages/Today';

function NotFound() {
  const { t } = useText();
  return (
    <div className="empty">
      <h1>{t('notFound')}</h1>
      <Link to="/">{t('goToday')}</Link>
    </div>
  );
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // Without it the app still works, only not offline.
  navigator.serviceWorker.register('/sw.js').catch(() => undefined);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Today />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="calendar" element={<Calendar />} />
          <Route path="focus" element={<Focus />} />
          <Route path="garden" element={<Garden />} />
          <Route path="health" element={<Health />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
