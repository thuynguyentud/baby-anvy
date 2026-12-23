import { addDays, monthBounds } from '../../data/time';
import type { DayKey } from '../../data/types';

/** Days of a month for a grid that starts on Monday; null fills the cells before the 1st. */
export function monthGrid(year: number, month: number): (DayKey | null)[] {
  const { first, last } = monthBounds(year, month);
  const blanks = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const cells: (DayKey | null)[] = Array.from({ length: blanks }, () => null);
  for (let day = first; day <= last; day = addDays(day, 1)) cells.push(day);
  return cells;
}

/** Year and month (1 to 12) of a day. */
export function monthOf(day: DayKey): { year: number; month: number } {
  return { year: Number(day.slice(0, 4)), month: Number(day.slice(5, 7)) };
}

/** First day of the month `count` months away from the month of `day`. */
export function firstOfMonth(day: DayKey, count: number): DayKey {
  const { year, month } = monthOf(day);
  return monthBounds(year, month + count).first;
}
