import { describe, expect, it } from 'vitest';
import { readQuickAdd } from '../src/lib/quickAdd';

const categories = [
  { id: 'h', name: 'Health', color: '' },
  { id: 'w', name: 'Side project', color: '' },
  { id: 'b', name: 'בריאות', color: '' },
];
// A Friday.
const read = (line: string) => readQuickAdd(line, categories, '2027-01-01');

describe('quick add', () => {
  it('reads day, priority and category', () => {
    expect(read('Call the dentist tomorrow !high #health')).toEqual({
      title: 'Call the dentist',
      due: '2027-01-02',
      priority: 'high',
      category: 'h',
    });
    expect(read('Write docs #side-project').category).toBe('w');
  });

  it('takes the next weekday, never today', () => {
    expect(read('Gym on Monday')).toEqual({ title: 'Gym', due: '2027-01-04' });
    expect(read('Gym friday').due).toBe('2027-01-08');
  });

  it('reads repeats', () => {
    expect(read('Stretch daily')).toEqual({ title: 'Stretch', due: '2027-01-01', repeat: 'daily' });
    expect(read('Trash weekly monday')).toEqual({ title: 'Trash', due: '2027-01-04', repeat: 'weekly' });
  });

  it('leaves ordinary words alone', () => {
    expect(read('Plan Monday meeting')).toEqual({ title: 'Plan Monday meeting' });
    expect(read('Today')).toEqual({ title: 'Today' });
    expect(read('Fix issue #42')).toEqual({ title: 'Fix issue #42' });
  });

  it('reads Hebrew', () => {
    expect(read('לקבוע תור מחר !גבוהה #בריאות')).toEqual({
      title: 'לקבוע תור',
      due: '2027-01-02',
      priority: 'high',
      category: 'b',
    });
    expect(read('ריצה בשני').due).toBe('2027-01-04');
  });
});
