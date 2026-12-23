// Field names follow design-principles/data.md.

export type LogKind = 'feed' | 'sleep' | 'diaper';
export type FeedDetail = 'left' | 'right' | 'bottle';
export type DiaperDetail = 'wet' | 'dirty' | 'both';

/** Instants are UTC strings from Date.toISOString(), so they sort as text. */
export type Instant = string;
/** Local calendar day, YYYY-MM-DD. */
export type DayKey = string;
/** Local time of day, HH:MM. */
export type TimeOfDay = string;

export interface SyncFields {
  id: string;
  updated_at: Instant;
  deleted_at: Instant | null;
  /** Null until the user signs in. */
  user_id: string | null;
}

export interface FeedContent {
  kind: 'feed';
  started_at: Instant;
  ended_at: Instant | null;
  detail: FeedDetail;
  amount_ml: number | null;
}

export interface SleepContent {
  kind: 'sleep';
  started_at: Instant;
  ended_at: Instant | null;
  detail: null;
  amount_ml: null;
}

export interface DiaperContent {
  kind: 'diaper';
  started_at: Instant;
  ended_at: null;
  detail: DiaperDetail;
  amount_ml: null;
}

export type LogContent = FeedContent | SleepContent | DiaperContent;
export type Log = LogContent & SyncFields;

export interface EventContent {
  title: string;
  date: DayKey;
  time: TimeOfDay;
}
export type CalendarEvent = EventContent & SyncFields;
