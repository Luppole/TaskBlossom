import { describe, expect, it } from 'vitest';
import { achievements, caloriesOn, growth, longestStreak, stage, streak, workoutsThisWeek } from '../src/lib/stats';
import { withTasks } from './helpers';

const on = (...days: string[]) => growth(withTasks(...days.map((doneOn) => ({ title: 'x', doneOn }))));

describe('garden', () => {
  it('grows with tasks and focus time', () => {
    const data = withTasks({ title: 'a', doneOn: '2027-01-01' }, { title: 'b' });
    data.focus = [
      { id: '1', day: '2027-01-01', minutes: 15, task: null },
      { id: '2', day: '2027-01-01', minutes: 40, task: null },
      { id: '3', day: '2027-01-02', minutes: 10, task: null },
    ];
    expect([...growth(data)]).toEqual([['2027-01-01', 3]]);
    expect([0, 1, 2, 3, 4, 9].map(stage)).toEqual([0, 1, 2, 3, 4, 4]);
  });

  it('counts days in a row', () => {
    const done = on('2027-01-01', '2027-01-02', '2027-01-03', '2027-01-06');
    expect(streak(done, '2027-01-03')).toBe(3);
    expect(streak(done, '2027-01-04')).toBe(3);
    expect(streak(done, '2027-01-05')).toBe(0);
    expect(streak(done, '2027-01-06')).toBe(1);
    expect(longestStreak(done)).toBe(3);
    expect(longestStreak(on())).toBe(0);
  });

  it('keeps an achievement after the streak ends', () => {
    const data = withTasks(...['2026-12-01', '2026-12-02', '2026-12-03'].map((doneOn) => ({ title: 'x', doneOn })));
    const list = achievements(data);
    expect(list.find((a) => a.id === 'streak-3')).toMatchObject({ now: 3 });
    expect(list.find((a) => a.id === 'tasks-10')).toMatchObject({ now: 3, goal: 10 });
  });
});

describe('health', () => {
  it('adds up a day and a week', () => {
    const data = withTasks();
    data.meals = [
      { id: '1', day: '2027-01-01', kind: 'lunch', name: 'a', calories: 500 },
      { id: '2', day: '2027-01-01', kind: 'snack', name: 'b', calories: 120 },
      { id: '3', day: '2027-01-02', kind: 'lunch', name: 'c', calories: 900 },
    ];
    data.workouts = ['2026-12-26', '2026-12-27', '2027-01-02'].map((day, i) => ({ id: `${i}`, day, name: 'run', minutes: 30 }));
    expect(caloriesOn(data, '2027-01-01')).toBe(620);
    expect(workoutsThisWeek(data, '2027-01-01')).toBe(2);
  });
});
