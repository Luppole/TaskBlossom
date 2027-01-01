import { describe, expect, it } from 'vitest';
import { addDays, addMonths, monthGrid, startOfWeek } from '../src/lib/dates';
import { byUrgency, newTask, nextDue, readData, toggleTask } from '../src/lib/model';
import { withTasks } from './helpers';

describe('dates', () => {
  it('counts over months, years and summer time', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-03-25', 3)).toBe('2027-03-28');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
  });

  it('keeps to the end of a short month', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28');
    expect(addMonths('2027-11-15', 2)).toBe('2028-01-15');
  });

  it('covers a month with full weeks', () => {
    const grid = monthGrid('2027-01-15');
    expect(grid[0]).toBe('2026-12-27');
    expect(grid.at(-1)).toBe('2027-02-06');
    expect(grid.length % 7).toBe(0);
    expect(monthGrid('2026-12-15').at(-1)).toBe('2027-01-02');
    expect(monthGrid('2026-02-10')).toHaveLength(28);
    expect(startOfWeek('2027-01-01')).toBe('2026-12-27');
  });
});

describe('tasks', () => {
  it('finishes a task and opens it again', () => {
    const data = withTasks({ title: 'Read' });
    const done = toggleTask(data, data.tasks[0].id, '2027-01-05');
    expect(done.tasks[0].doneOn).toBe('2027-01-05');
    expect(toggleTask(done, data.tasks[0].id, '2027-01-06').tasks[0].doneOn).toBeNull();
  });

  it('plants the next one of a repeating task, once', () => {
    const data = withTasks({
      title: 'Water the plants',
      due: '2027-01-04',
      repeat: 'weekly',
      steps: [{ id: 'a', title: 'Kitchen', done: true }],
    });
    const id = data.tasks[0].id;
    const done = toggleTask(data, id, '2027-01-05');
    expect(done.tasks).toHaveLength(2);
    expect(done.tasks[1]).toMatchObject({ due: '2027-01-11', repeat: 'weekly', doneOn: null });
    expect(done.tasks[1].steps[0].done).toBe(false);
    const again = toggleTask(toggleTask(done, id, '2027-01-05'), id, '2027-01-05');
    expect(again.tasks).toHaveLength(2);
  });

  it('never repeats into the past', () => {
    expect(nextDue(newTask({ title: 'x', due: '2026-11-30', repeat: 'daily' }), '2027-01-05')).toBe('2027-01-06');
    expect(nextDue(newTask({ title: 'x', due: '2026-10-31', repeat: 'monthly' }), '2027-02-01')).toBe('2027-02-28');
  });

  it('sorts by day and then by priority', () => {
    const { tasks } = withTasks(
      { title: 'later' },
      { title: 'low', due: '2027-01-02', priority: 'low' },
      { title: 'high', due: '2027-01-02', priority: 'high' },
      { title: 'first', due: '2027-01-01' },
    );
    expect(tasks.sort(byUrgency).map((t) => t.title)).toEqual(['first', 'high', 'low', 'later']);
  });
});

describe('saved data', () => {
  it('comes back the same', () => {
    const data = withTasks({ title: 'Read', due: '2027-01-02' });
    expect(readData(JSON.stringify(data))).toEqual(data);
  });

  it('refuses other files and repairs missing parts', () => {
    expect(readData('hello')).toBeNull();
    expect(readData('{"tasks":[]}')).toBeNull();
    expect(readData('[1]')).toBeNull();
    const data = readData('{"version":1,"tasks":[{"id":"1","title":"Old"},{"id":"2"},5]}');
    expect(data?.tasks).toHaveLength(1);
    expect(data?.tasks[0]).toMatchObject({ priority: 'medium', steps: [], doneOn: null });
    expect(data?.settings.focusMinutes).toBe(25);
  });
});
