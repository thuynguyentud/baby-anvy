import { describe, expect, it } from 'vitest';
import { firstOfMonth, monthGrid } from './month';

const blanks = (cells: (string | null)[]) => cells.filter((cell) => cell === null).length;

describe('month grid', () => {
  it('starts on Monday', () => {
    // 1 March 2027 is a Monday, 1 August 2027 a Sunday.
    expect(monthGrid(2027, 3)[0]).toBe('2027-03-01');
    expect(blanks(monthGrid(2027, 8))).toBe(6);
    expect(monthGrid(2027, 8)[6]).toBe('2027-08-01');
  });

  it('holds every day once, also when the clocks change', () => {
    for (const [month, days] of [[2, 28], [3, 31], [10, 31], [12, 31]] as const) {
      const cells = monthGrid(2027, month).filter((cell) => cell !== null);
      expect(new Set(cells).size).toBe(days);
      expect(cells).toHaveLength(days);
      expect(cells.at(-1)?.slice(8)).toBe(String(days));
    }
    expect(monthGrid(2028, 2).at(-1)).toBe('2028-02-29');
  });

  it('needs four to six rows', () => {
    const rows = (year: number, month: number) => Math.ceil(monthGrid(year, month).length / 7);
    expect([rows(2027, 2), rows(2027, 3), rows(2027, 8)]).toEqual([4, 5, 6]);
  });

  it('moves between months across years', () => {
    expect(firstOfMonth('2027-01-31', 1)).toBe('2027-02-01');
    expect(firstOfMonth('2027-01-31', -1)).toBe('2026-12-01');
    expect(firstOfMonth('2026-12-23', 1)).toBe('2027-01-01');
  });
});
