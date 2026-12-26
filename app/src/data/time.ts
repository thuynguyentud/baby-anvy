import type { DayKey, Instant, TimeOfDay } from './types';

const pad = (n: number) => String(n).padStart(2, '0');

export function dayKey(date: Date): DayKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function timeOfDay(date: Date): TimeOfDay {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const isTimeOfDay = (text: string): boolean => /^([01]\d|2[0-3]):[0-5]\d$/.test(text);

/**
 * Puts the colon into a time while it is being typed: 1430 becomes 14:30. Three digits are enough when no hour can
 * start with the first one: 930 becomes 09:30. Anything else stays as typed, and is not a time yet.
 */
export function typedTime(text: string): string {
  let digits = text.replace(/\D/g, '');
  if (/^[3-9]\d\d$/.test(digits)) digits = `0${digits}`;
  return digits.length >= 4 ? `${digits.slice(0, 2)}:${digits.slice(2, 4)}` : text.replace(/[^\d:]/g, '');
}

/** Local day and time to a Date. Returns null when either part is missing or invalid. */
export function toDate(day: DayKey, time: TimeOfDay): Date | null {
  const date = new Date(`${day}T${time}`);
  return day && time && !Number.isNaN(date.getTime()) ? date : null;
}

/** Moves by calendar days, so it stays correct when the clocks change. */
export function addDays(day: DayKey, count: number): DayKey {
  const date = new Date(`${day}T12:00`);
  date.setDate(date.getDate() + count);
  return dayKey(date);
}

/** Start (inclusive) and end (exclusive) of a local day. */
export function dayBounds(day: DayKey): { start: Instant; end: Instant } {
  return {
    start: new Date(`${day}T00:00`).toISOString(),
    end: new Date(`${addDays(day, 1)}T00:00`).toISOString(),
  };
}

/** First and last day of a month. `month` is 1 to 12. */
export function monthBounds(year: number, month: number): { first: DayKey; last: DayKey } {
  return { first: dayKey(new Date(year, month - 1, 1)), last: dayKey(new Date(year, month, 0)) };
}
