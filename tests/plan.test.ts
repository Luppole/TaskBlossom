import { describe, expect, it } from 'vitest';
import { moveTask, weekPlan } from '../src/lib/plan';
import { withTasks } from './helpers';

const NOW = '2027-01-05'; // a Tuesday

describe('the week', () => {
  const { tasks } = withTasks(
    { title: 'Late', due: '2027-01-04' },
    { title: 'Today', due: NOW },
    { title: 'Urgent today', due: NOW, priority: 'high' },
    { title: 'Next week', due: '2027-01-10' },
    { title: 'Some day' },
    { title: 'Was done', due: '2027-01-03', doneOn: '2027-01-04' },
    { title: 'Done without a day', doneOn: '2027-01-04' },
  );
  const titles = (list: { title: string }[]) => list.map((t) => t.title);

  it('runs from Sunday to Saturday', () => {
    const { days } = weekPlan(tasks, NOW, NOW);
    expect([days[0].day, days.at(-1)?.day]).toEqual(['2027-01-03', '2027-01-09']);
  });

  it('puts tasks on their day, the urgent ones first', () => {
    const { days } = weekPlan(tasks, NOW, NOW);
    expect(titles(days[2].open)).toEqual(['Urgent today', 'Today']);
    expect(titles(days[0].done)).toEqual(['Was done']);
    expect(titles(days[1].done)).toEqual(['Done without a day']);
  });

  it('shows a late task once, with those that wait for a day', () => {
    const { days, waiting } = weekPlan(tasks, NOW, NOW);
    expect(titles(waiting)).toEqual(['Late', 'Some day']);
    expect(days.flatMap((d) => titles(d.open))).not.toContain('Late');
  });

  it('moves only the chosen task', () => {
    const data = withTasks({ title: 'A', due: NOW }, { title: 'B', due: NOW });
    expect(moveTask(data, data.tasks[0].id, '2027-01-08').tasks.map((t) => t.due)).toEqual(['2027-01-08', NOW]);
    expect(moveTask(data, data.tasks[1].id, null).tasks.map((t) => t.due)).toEqual([NOW, null]);
  });
});
