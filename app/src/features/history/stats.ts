import { dayBounds, dayKey } from '../../data/time';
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
