import { addDays, dayBounds, dayKey } from '../../data/time';
import type { DayKey, Log } from '../../data/types';

export interface DayStats {
  /** Nothing was recorded for this day. */
  empty: boolean;
  feeds: number;
  bottleMl: number;
  sleepMs: number;
  diapers: number;
  /** A nappy that is both wet and dirty counts in each. */
  wet: number;
  dirty: number;
}

/** The part of a log that lies within a local day. A log in progress lasts until now. */
export function msOnDay(log: Log, day: DayKey, now: number): number {
  const { start, end } = dayBounds(day);
  const from = Math.max(Date.parse(log.started_at), Date.parse(start));
  const to = Math.min(log.ended_at === null ? now : Date.parse(log.ended_at), Date.parse(end));
  return Math.max(0, to - from);
}

/** Sleep is split at midnight; everything else counts on the day it started. */
export function dayStats(logs: readonly Log[], day: DayKey, now: number): DayStats {
  const stats: DayStats = { empty: true, feeds: 0, bottleMl: 0, sleepMs: 0, diapers: 0, wet: 0, dirty: 0 };
  for (const log of logs) {
    const startedHere = dayKey(new Date(log.started_at)) === day;
    const slept = log.kind === 'sleep' ? msOnDay(log, day, now) : 0;
    if (!startedHere && slept === 0) continue;
    stats.empty = false;
    stats.sleepMs += slept;
    if (log.kind === 'feed') {
      stats.feeds += 1;
      if (log.detail === 'bottle') stats.bottleMl += log.amount_ml ?? 0;
    } else if (log.kind === 'diaper') {
      stats.diapers += 1;
      if (log.detail !== 'dirty') stats.wet += 1;
      if (log.detail !== 'wet') stats.dirty += 1;
    }
  }
  return stats;
}

/** Averages per day. */
export interface WeekStats {
  monday: DayKey;
  /** How many days the averages are made of. When it is 0, the averages are 0 too. */
  days: number;
  feeds: number;
  bottleMl: number;
  sleepMs: number;
  wet: number;
  dirty: number;
}

export function mondayOf(day: DayKey): DayKey {
  return addDays(day, -((new Date(`${day}T12:00`).getDay() + 6) % 7));
}

/**
 * Only finished days on which something was started count. Today would pull the average down, and so would a forgotten
 * day that only has the end of the night before.
 */
export function weekStats(logs: readonly Log[], monday: DayKey, today: DayKey, now: number): WeekStats {
  const recorded = new Set(logs.map((log) => dayKey(new Date(log.started_at))));
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
    .filter((day) => day < today && recorded.has(day))
    .map((day) => dayStats(logs, day, now));
  const average = (key: 'feeds' | 'bottleMl' | 'sleepMs' | 'wet' | 'dirty') =>
    days.reduce((sum, stats) => sum + stats[key], 0) / Math.max(1, days.length);
  return {
    monday, days: days.length, feeds: average('feeds'), bottleMl: average('bottleMl'),
    sleepMs: average('sleepMs'), wet: average('wet'), dirty: average('dirty'),
  };
}
