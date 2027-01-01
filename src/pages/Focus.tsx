import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useText } from '../i18n';
import { today } from '../lib/dates';
import { byUrgency } from '../lib/model';
import { useData } from '../lib/store';
import { pause, resume, start, stop, timeLeft, useTimer } from '../lib/timer';

const RADIUS = 130;
const LENGTH = 2 * Math.PI * RADIUS;

export function Focus() {
  const { t } = useText();
  const { tasks, settings, focus } = useData();
  const [params] = useSearchParams();
  const timer = useTimer();
  const [task, setTask] = useState(params.get('task') ?? timer.task ?? '');
  const running = timer.phase !== 'idle';
  const total = running ? timer.total : settings.focusMinutes * 60_000;
  const left = running ? timeLeft(timer) : total;
  const seconds = Math.ceil(left / 1000);
  const minutes = focus.filter((s) => s.day === today()).reduce((sum, s) => sum + s.minutes, 0);
  const open = tasks.filter((x) => !x.doneOn).sort(byUrgency);

  return (
    <div className="focus">
      <h1>{t(timer.phase === 'break' ? 'breakTime' : 'focusTime')}</h1>
      <div className={`dial ${timer.phase}`}>
        <svg viewBox="0 0 280 280" aria-hidden="true">
          <circle className="track" cx="140" cy="140" r={RADIUS} />
          <circle
            className="left"
            cx="140"
            cy="140"
            r={RADIUS}
            strokeDasharray={LENGTH}
            strokeDashoffset={LENGTH * (1 - left / total)}
          />
        </svg>
        <span role="timer">
          {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
        </span>
      </div>
      <label className="field">
        {t('workingOn')}
        <select value={running ? (timer.task ?? '') : task} disabled={running} onChange={(e) => setTask(e.target.value)}>
          <option value="">{t('noTask')}</option>
          {open.map((x) => (
            <option key={x.id} value={x.id}>
              {x.title}
            </option>
          ))}
        </select>
      </label>
      <div className="buttons">
        {!running && (
          <button className="primary big" onClick={() => start(settings.focusMinutes, task || null, settings)}>
            {t('start')}
          </button>
        )}
        {running && (
          <>
            <button className="primary big" onClick={timer.endsAt === null ? resume : pause}>
              {t(timer.endsAt === null ? 'resume' : 'pause')}
            </button>
            <button className="big" onClick={stop}>
              {t(timer.phase === 'break' ? 'skip' : 'stop')}
            </button>
          </>
        )}
      </div>
      <p>{t('focusedToday', { n: minutes })}</p>
      <p className="hint">{t('focusHint')}</p>
    </div>
  );
}
