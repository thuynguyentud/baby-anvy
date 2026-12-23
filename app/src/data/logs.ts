import Dexie from 'dexie';
import { db } from './db';
import { insert, remove, replace, type Saved } from './store';
import { dayBounds } from './time';
import type { DayKey, FeedContent, Log, LogContent, LogKind, SleepContent } from './types';
import { useLive } from './useLive';

export type TimedLog = Extract<Log, { kind: 'feed' | 'sleep' }>;

const content = ({ id, updated_at, deleted_at, user_id, ...rest }: Log) => rest as LogContent;

export const addLog = (log: LogContent): Promise<Saved> => insert<LogContent>(db.logs, log);
export const updateLog = (id: string, log: LogContent): Promise<Saved> => replace<LogContent>(db.logs, id, log);
export const deleteLog = (id: string): Promise<Saved> => remove(db.logs, id);

/** Starts a feed or sleep now. Does nothing and returns null if one of that kind is already running. */
export function startLog(
  log: Pick<FeedContent, 'kind' | 'detail'> | Pick<SleepContent, 'kind'>,
): Promise<Saved | null> {
  return db.transaction('rw', db.logs, async () => {
    if ((await latest(log.kind, isRunning)) !== null) return null;
    const times = { started_at: new Date().toISOString(), ended_at: null, amount_ml: null };
    return addLog(log.kind === 'feed' ? { ...log, ...times } : { kind: 'sleep', detail: null, ...times });
  });
}

/** Stops a running feed or sleep now. */
export function stopLog(log: TimedLog): Promise<Saved> {
  return updateLog(log.id, { ...content(log), ended_at: new Date().toISOString() } as LogContent);
}

/** Sets the milk amount of a feed that is already saved. */
export function setAmount(id: string, amount_ml: number): Promise<Saved> {
  return db.transaction('rw', db.logs, async () => {
    const log = await db.logs.get(id);
    if (log?.kind !== 'feed') throw new Error(`Log ${id} is not a feed`);
    return updateLog(id, { ...content(log), amount_ml } as LogContent);
  });
}

const isRunning = (log: Log) => log.kind !== 'diaper' && log.ended_at === null;

/** Newest visible log of a kind that `accept` allows. */
async function latest(kind: LogKind, accept: (log: Log) => boolean): Promise<Log | null> {
  const found = await db.logs
    .where('[kind+started_at]')
    .between([kind, Dexie.minKey], [kind, Dexie.maxKey])
    .reverse()
    .filter((log) => log.deleted_at === null && accept(log))
    .first();
  return found ?? null;
}

export async function logsOnDay(day: DayKey): Promise<Log[]> {
  const { start, end } = dayBounds(day);
  const logs = await db.logs.where('started_at').between(start, end, true, false).reverse().sortBy('started_at');
  return logs.filter((log) => log.deleted_at === null);
}
export const lastLog = (kind: LogKind) => latest(kind, (log) => !isRunning(log));
export const runningLog = async (kind: 'feed' | 'sleep') => (await latest(kind, isRunning)) as TimedLog | null;

/** Logs that started on a local day, newest first. */
export const useLogsOnDay = (day: DayKey) => useLive(() => logsOnDay(day), [day]);

/** The most recently started finished log of a kind; null if there is none. */
export function useLastLog(kind: LogKind): Log | null | undefined {
  return useLive(() => lastLog(kind), [kind]);
}

/** The feed or sleep in progress; null if there is none. */
export function useRunningLog(kind: 'feed' | 'sleep'): TimedLog | null | undefined {
  return useLive(() => runningLog(kind), [kind]);
}
