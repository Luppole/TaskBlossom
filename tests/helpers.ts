import { emptyData, newTask, type Data, type Task } from '../src/lib/model';

export const withTasks = (...tasks: (Partial<Task> & { title: string })[]): Data => ({
  ...emptyData(),
  tasks: tasks.map((t) => newTask(t, '2027-01-01')),
});
