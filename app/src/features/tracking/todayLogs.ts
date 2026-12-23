import { lastLog, runningLog, type TimedLog } from '../../data/logs';
import type { FeedDetail, Log } from '../../data/types';

/** Kinds with a "time since last" on Today. */
export type MainKind = 'feed' | 'sleep' | 'diaper';

export interface TodayLogs {
  last: Record<MainKind, Log | null>;
  running: { feed: TimedLog | null; sleep: TimedLog | null };
}

/** Read together, so the screen never shows a stopped feed before its record is there. */
export async function loadTodayLogs(): Promise<TodayLogs> {
  const [feed, sleep, diaper, runningFeed, runningSleep] = await Promise.all([
    lastLog('feed'), lastLog('sleep'), lastLog('diaper'), runningLog('feed'), runningLog('sleep'),
  ]);
  return { last: { feed, sleep, diaper }, running: { feed: runningFeed, sleep: runningSleep } };
}

/** A running feed shows its own side; otherwise the user's pick, then the side of the last feed. */
export function feedChoice({ last, running }: TodayLogs, picked: FeedDetail | null): FeedDetail {
  if (running.feed?.kind === 'feed') return running.feed.detail;
  return picked ?? (last.feed?.kind === 'feed' ? last.feed.detail : 'left');
}

/** Time since a feed or sleep ended, or since a nappy change. */
export const msSince = (log: Log, now: number) => now - Date.parse(log.ended_at ?? log.started_at);
