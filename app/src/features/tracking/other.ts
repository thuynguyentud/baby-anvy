import { dayKey, timeOfDay, toDate } from '../../data/time';
import type { DayKey, OtherContent, TimeOfDay } from '../../data/types';

export interface OtherForm {
  note: string;
  activity: string | null;
  day: DayKey;
  time: TimeOfDay;
}

export type OtherError = 'needNote' | 'badTime';

export const newOther = (now: number): OtherForm => {
  const date = new Date(now);
  return { note: '', activity: null, day: dayKey(date), time: timeOfDay(date) };
};

/** Checks the form and turns it into a log. `openedAt` is the moment the form was filled with. */
export function toOther(form: OtherForm, openedAt: number, now: number): OtherContent | OtherError {
  const note = form.note.trim();
  if (note === '' && form.activity === null) return 'needNote';
  // An untouched time is exact, also in the hour that repeats in autumn.
  const suggested = newOther(openedAt);
  const untouched = form.day === suggested.day && form.time === suggested.time;
  const start = untouched ? new Date(openedAt) : toDate(form.day, form.time);
  // A time skipped in spring comes back as another time.
  if (!start || start.getTime() > now || dayKey(start) !== form.day || timeOfDay(start) !== form.time) return 'badTime';
  return {
    kind: 'other', detail: null, started_at: start.toISOString(), ended_at: null, amount_ml: null,
    ...(note !== '' && { note }), ...(form.activity !== null && { activity_id: form.activity }),
  };
}
