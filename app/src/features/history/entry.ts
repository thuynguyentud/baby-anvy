import { isRunning } from '../../data/logs';
import { addDays, dayKey, timeOfDay, toDate } from '../../data/time';
import type { DayKey, DiaperDetail, FeedDetail, Instant, Log, LogContent, LogKind, TimeOfDay } from '../../data/types';

/** What the edit sheet holds while it is open. */
export interface EntryForm {
  /** Day the log starts on. */
  day: DayKey;
  kind: LogKind;
  feedDetail: FeedDetail;
  diaperDetail: DiaperDetail;
  start: TimeOfDay;
  end: TimeOfDay;
  amount: string;
  note: string;
  /** One of the parents' own activities; only for "other". */
  activity: string | null;
  /** Opened on a log still in progress, which stays so while `end` is empty. */
  running: boolean;
}

export type EntryError = 'badTime' | 'tooLong' | 'badAmount' | 'needNote';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const MAX_DURATION = 16 * HOUR;
const DEFAULT_DURATION = 15 * MINUTE;

/** Fifteen minutes after the start, but never still to come. */
const suggestedEnd = (start: number, now: number) => timeOfDay(new Date(Math.min(start + DEFAULT_DURATION, now)));

/** Starting values for a past log: half an hour ago today, noon on other days. */
export function newForm(day: DayKey, now: number, feedDetail: FeedDetail): EntryForm {
  const start = day === dayKey(new Date(now))
    ? Math.max(new Date(`${day}T00:00`).getTime(), now - 30 * MINUTE)
    : new Date(`${day}T12:00`).getTime();
  return {
    day, kind: 'feed', feedDetail, diaperDetail: 'wet',
    start: timeOfDay(new Date(start)), end: suggestedEnd(start, now), amount: '', note: '', activity: null, running: false,
  };
}

export function formFromLog(log: Log, now: number, feedDetail: FeedDetail): EntryForm {
  const start = new Date(log.started_at);
  const running = isRunning(log);
  return {
    day: dayKey(start),
    kind: log.kind,
    feedDetail: log.kind === 'feed' ? log.detail : feedDetail,
    diaperDetail: log.kind === 'diaper' ? log.detail : 'wet',
    start: timeOfDay(start),
    // A nappy or other activity has no end; the suggestion is used if its kind is changed.
    end: log.ended_at !== null ? timeOfDay(new Date(log.ended_at)) : running ? '' : suggestedEnd(start.getTime(), now),
    amount: log.amount_ml === null ? '' : String(log.amount_ml),
    note: log.kind === 'other' ? log.note ?? '' : '',
    activity: log.kind === 'other' ? log.activity_id ?? null : null,
    running,
  };
}

/** Checks the form and turns it into a log. `old` is the log being edited, as it is stored now. */
export function toContent(form: EntryForm, now: number, old: Log | null): LogContent | EntryError {
  const start = instantsAt(form.day, form.start, old?.started_at)[0];
  if (start === undefined || start > now) return 'badTime';
  const started_at = new Date(start).toISOString();

  if (form.kind === 'diaper') {
    return { kind: 'diaper', detail: form.diaperDetail, started_at, ended_at: null, amount_ml: null };
  }

  if (form.kind === 'other') {
    const note = form.note.trim();
    if (note === '' && form.activity === null) return 'needNote';
    return {
      kind: 'other', detail: null, started_at, ended_at: null, amount_ml: null,
      ...(note !== '' && { note }), ...(form.activity !== null && { activity_id: form.activity }),
    };
  }

  let ended_at: Instant | null;
  if (form.running && form.end === '') {
    // Null, unless it was stopped while the sheet was open.
    ended_at = old?.ended_at ?? null;
    if (ended_at !== null && ended_at < started_at) return 'badTime';
  } else {
    const end = endInstant(form, start, old);
    if (end === null) return 'badTime';
    if (end - start > MAX_DURATION) return 'tooLong';
    if (end > now) return 'badTime';
    ended_at = new Date(end).toISOString();
  }

  if (form.kind === 'sleep') return { kind: 'sleep', detail: null, started_at, ended_at, amount_ml: null };

  const detail = form.feedDetail;
  let amount_ml: number | null = null;
  if (detail === 'bottle') {
    const text = form.amount.trim();
    if (text !== '') {
      amount_ml = /^\d+$/.test(text) ? Number(text) : 0;
      if (amount_ml === 0) return 'badAmount';
    }
  } else if (old?.kind === 'feed' && old.detail === detail) {
    // The field is hidden here, so keep what is stored.
    amount_ml = old.amount_ml;
  }
  return { kind: 'feed', detail, started_at, ended_at, amount_ml };
}

/** The first time the clock shows `form.end` after the start, today or tomorrow. */
function endInstant(form: EntryForm, start: number, old: Log | null): number | null {
  if (old?.ended_at && hasTime(old.started_at, form.day, form.start) && timeOfDay(new Date(old.ended_at)) === form.end) {
    return Date.parse(old.ended_at);
  }
  // Times are typed in whole minutes, but a stored start has seconds.
  const startMinute = Math.floor(start / MINUTE) * MINUTE;
  const end = [form.day, addDays(form.day, 1)]
    .flatMap((day) => instantsAt(day, form.end, old?.ended_at))
    .find((instant) => instant >= startMinute);
  return end === undefined ? null : Math.max(end, start);
}

/**
 * The moments a local clock shows this time: usually one, none in the hour skipped in spring, two in the hour
 * repeated in autumn. A stored moment with the same time comes first, so its seconds are kept.
 */
function instantsAt(day: DayKey, time: TimeOfDay, stored: Instant | null | undefined): number[] {
  const first = toDate(day, time)?.getTime();
  if (first === undefined) return [];
  const found = [first, first + HOUR].filter((instant) => hasTime(instant, day, time));
  return stored && hasTime(stored, day, time) ? [Date.parse(stored), ...found] : found;
}

function hasTime(instant: Instant | number, day: DayKey, time: TimeOfDay): boolean {
  const date = new Date(instant);
  return dayKey(date) === day && timeOfDay(date) === time;
}
