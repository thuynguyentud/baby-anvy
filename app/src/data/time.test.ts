import { describe, expect, it } from 'vitest';
import { addDays, dayBounds, dayKey, monthBounds, timeOfDay, toDate, isTimeOfDay, typedTime } from './time';

describe('time', () => {
  it('formats local day and time', () => {
    const date = new Date(2027, 2, 5, 7, 4);
    expect(dayKey(date)).toBe('2027-03-05');
    expect(timeOfDay(date)).toBe('07:04');
  });

  it('turns day and time back into a date', () => {
    expect(toDate('2027-03-05', '07:04')).toEqual(new Date(2027, 2, 5, 7, 4));
    expect(toDate('2027-03-05', '')).toBeNull();
    expect(toDate('2027-03-05', '99:00')).toBeNull();
  });

  it('moves across months, years and clock changes', () => {
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
    // Clocks change in Germany on 28 March and 31 October 2027.
    expect(addDays('2027-03-27', 2)).toBe('2027-03-29');
    expect(addDays('2027-11-01', -2)).toBe('2027-10-30');
  });

  it('gives day bounds that meet the next day', () => {
    for (const day of ['2027-03-27', '2027-03-28', '2027-10-31']) {
      expect(dayBounds(day).end).toBe(dayBounds(addDays(day, 1)).start);
    }
    const { start, end } = dayBounds('2027-03-05');
    const lateFeed = new Date(2027, 2, 5, 23, 59, 59).toISOString();
    expect(start <= lateFeed && lateFeed < end).toBe(true);
  });

  it('finds the last day of a month', () => {
    expect(monthBounds(2028, 2)).toEqual({ first: '2028-02-01', last: '2028-02-29' });
    expect(monthBounds(2027, 12)).toEqual({ first: '2027-12-01', last: '2027-12-31' });
  });
});

it('puts the colon into a typed time', () => {
  const cases = {
    '1430': '14:30', '14:30': '14:30', '930': '09:30', '9:30': '09:30', '0': '0', '14': '14', '143': '143', '14:3': '14:3',
    '2575': '25:75', '14h3': '143', '': '',
  };
  for (const [typed, shown] of Object.entries(cases)) expect(typedTime(typed)).toBe(shown);
  expect(['14:30', '00:00', '23:59'].every(isTimeOfDay)).toBe(true);
  expect(['', '143', '24:00', '25:75', '12:60'].some(isTimeOfDay)).toBe(false);
});
