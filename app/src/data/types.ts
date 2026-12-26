// Field names follow design-principles/data.md.

export type LogKind = 'feed' | 'sleep' | 'diaper' | 'other';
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
  /** Only on this phone: set while the record has changes the server does not have yet. */
  pending?: 1;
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

/** Anything else worth keeping, e.g. a bath. Has an activity, a note or both. */
export interface OtherContent {
  kind: 'other';
  started_at: Instant;
  ended_at: null;
  detail: null;
  amount_ml: null;
  note?: string;
  activity_id?: string;
}

export type LogContent = FeedContent | SleepContent | DiaperContent | OtherContent;
export type Log = LogContent & SyncFields;

export interface EventContent {
  title: string;
  date: DayKey;
  time: TimeOfDay;
}
export type CalendarEvent = EventContent & SyncFields;

/** A kind of "other" activity the parents added themselves. Deleting one hides it; old logs still show its name. */
export interface ActivityContent {
  name: string;
}
export type Activity = ActivityContent & SyncFields;

/** At least one of the two is known. */
export interface MeasurementContent {
  date: DayKey;
  weight_g: number | null;
  length_mm: number | null;
}
export type Measurement = MeasurementContent & SyncFields;
