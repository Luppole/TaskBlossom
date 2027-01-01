import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { deleteFrom } from '../components/actions';
import { useText } from '../i18n';
import { addDays, today } from '../lib/dates';
import { newId, type MealKind } from '../lib/model';
import { caloriesOn, workoutsThisWeek } from '../lib/stats';
import { change, useData } from '../lib/store';

const KINDS: MealKind[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export function Health() {
  const { t, near } = useText();
  const data = useData();
  const [day, setDay] = useState(today());
  const { calorieGoal, workoutGoal } = data.settings;
  const calories = caloriesOn(data, day);
  const week = workoutsThisWeek(data, day);
  const meals = data.meals
    .filter((m) => m.day === day)
    .sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind));
  const workouts = data.workouts.filter((w) => w.day === day);

  const submit = (save: (form: FormData) => void) => (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    save(new FormData(form));
    form.reset();
    form.querySelector('input')?.focus();
  };
  const addMeal = submit((form) => {
    const meal = {
      id: newId(),
      day,
      kind: form.get('kind') as MealKind,
      name: String(form.get('name')).trim(),
      calories: Number(form.get('calories')),
    };
    change((d) => ({ ...d, meals: [...d.meals, meal] }));
  });
  const addWorkout = submit((form) => {
    const workout = { id: newId(), day, name: String(form.get('name')).trim(), minutes: Number(form.get('minutes')) };
    change((d) => ({ ...d, workouts: [...d.workouts, workout] }));
  });

  return (
    <>
      <header className="heading">
        <h1>{t('health')}</h1>
        <div className="pager">
          <button className="icon flip" aria-label={t('previousDay')} onClick={() => setDay(addDays(day, -1))}>
            <ChevronLeft />
          </button>
          <b>{near(day)}</b>
          <button
            className="icon flip"
            aria-label={t('nextDay')}
            disabled={day >= today()}
            onClick={() => setDay(addDays(day, 1))}
          >
            <ChevronRight />
          </button>
        </div>
      </header>

      <div className="health">
        <section>
          <h2>{t('meals')}</h2>
          <p>{t('caloriesOf', { n: calories, goal: calorieGoal })}</p>
          <progress className={calories > calorieGoal ? 'over' : ''} value={calories} max={calorieGoal} aria-hidden="true" />
          <ul className="log">
            {meals.map((m) => (
              <li key={m.id}>
                <span dir="auto">{m.name}</span>
                <small>{t(m.kind)}</small>
                <b>{m.calories}</b>
                <button className="icon" aria-label={t('deleteNamed', { name: m.name })} onClick={() => deleteFrom('meals', m, t)}>
                  <X />
                </button>
              </li>
            ))}
          </ul>
          {meals.length === 0 && <p className="empty">{t('noMeals')}</p>}
          <form className="log-form" onSubmit={addMeal}>
            <label className="field">
              {t('food')}
              <input name="name" required pattern=".*\S.*" />
            </label>
            <label className="field small">
              {t('calories')}
              <input name="calories" type="number" min="0" max="10000" required />
            </label>
            <select name="kind" aria-label={t('meals')}>
              {KINDS.map((kind) => (
                <option key={kind} value={kind}>
                  {t(kind)}
                </option>
              ))}
            </select>
            <button>{t('addMeal')}</button>
          </form>
        </section>

        <section>
          <h2>{t('workouts')}</h2>
          <p>{t('workoutsOf', { n: week, goal: workoutGoal })}</p>
          <progress value={week} max={workoutGoal} aria-hidden="true" />
          <ul className="log">
            {workouts.map((w) => (
              <li key={w.id}>
                <span dir="auto">{w.name}</span>
                <b>{t('minutesShort', { n: w.minutes })}</b>
                <button className="icon" aria-label={t('deleteNamed', { name: w.name })} onClick={() => deleteFrom('workouts', w, t)}>
                  <X />
                </button>
              </li>
            ))}
          </ul>
          {workouts.length === 0 && <p className="empty">{t('noWorkouts')}</p>}
          <form className="log-form" onSubmit={addWorkout}>
            <label className="field">
              {t('workout')}
              <input name="name" required pattern=".*\S.*" />
            </label>
            <label className="field small">
              {t('minutes')}
              <input name="minutes" type="number" min="1" max="1440" required />
            </label>
            <button>{t('addWorkout')}</button>
          </form>
        </section>

        <section>
          <h2>{t('weight')}</h2>
          <WeightChart />
          <form
            className="log-form"
            key={day}
            onSubmit={(event) => {
              event.preventDefault();
              const value = Number(new FormData(event.currentTarget).get('weight'));
              change((d) => ({ ...d, weight: { ...d.weight, [day]: value } }));
            }}
          >
            <label className="field small">
              {t('kilograms')}
              <input name="weight" type="number" min="20" max="400" step="0.1" required defaultValue={data.weight[day]} />
            </label>
            <button>{t('saveWeight')}</button>
          </form>
        </section>
      </div>
    </>
  );
}

/** The last thirty measurements. The distance between points follows the days between them. */
function WeightChart() {
  const { t, date } = useText();
  const points = Object.entries(useData().weight).sort(([a], [b]) => a.localeCompare(b)).slice(-30);
  if (points.length < 2) return null;

  const at = (day: string) => new Date(day).getTime();
  const values = points.map(([, kg]) => kg);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const first = at(points[0][0]);
  const span = at(points[points.length - 1][0]) - first;
  const place = ([day, kg]: [string, number]) =>
    [10 + ((at(day) - first) / span) * 300, high === low ? 50 : 90 - ((kg - low) / (high - low)) * 75] as const;
  const [endX, endY] = place(points[points.length - 1]);

  return (
    <figure className="weight" dir="ltr">
      <svg viewBox="0 0 360 100" role="img" aria-label={t('weightChart', { from: points[0][1], to: values[values.length - 1] })}>
        <polyline points={points.map((p) => place(p).join(',')).join(' ')} />
        <circle cx={endX} cy={endY} r="4" />
        <text x={endX + 9} y={endY + 4}>
          {values[values.length - 1]}
        </text>
      </svg>
      <figcaption>
        <span>{date(points[0][0], { month: 'short', day: 'numeric' })}</span>
        <span>{date(points[points.length - 1][0], { month: 'short', day: 'numeric' })}</span>
      </figcaption>
    </figure>
  );
}
