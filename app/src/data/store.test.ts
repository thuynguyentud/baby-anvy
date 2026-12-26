import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { addActivity, hideActivity, renameActivity } from './activities';
import { db } from './db';
import { addEvent, deleteEvent, eventsBetween, updateEvent } from './events';
import { addLog, deleteLog, lastLog, logsOnDay, logsTouching, runningLog, setAmount, startLog, stopLog, updateLog } from './logs';
import type { DiaperContent, SleepContent } from './types';

const local = (day: number, hour: number, minute = 0) => new Date(2027, 2, day, hour, minute).toISOString();
const diaper = (started_at: string): DiaperContent => ({
  kind: 'diaper', detail: 'wet', started_at, ended_at: null, amount_ml: null,
});
const sleep = (started_at: string, ended_at: string): SleepContent => ({
  kind: 'sleep', detail: null, started_at, ended_at, amount_ml: null,
});

beforeEach(async () => {
  await db.logs.clear();
  await db.events.clear();
  await db.activities.clear();
});

describe('running logs', () => {
  it('starts and stops a feed, then takes an amount', async () => {
    const saved = await startLog({ kind: 'feed', detail: 'bottle' });
    const running = await runningLog('feed');
    expect(running).toMatchObject({ id: saved?.id, detail: 'bottle', ended_at: null });
    expect(await lastLog('feed')).toBeNull();

    await stopLog(running!);
    await setAmount(running!.id, 90);
    expect(await runningLog('feed')).toBeNull();
    const last = await lastLog('feed');
    expect(last).toMatchObject({ id: saved?.id, started_at: running!.started_at, amount_ml: 90 });
    expect(last!.ended_at! >= last!.started_at).toBe(true);
  });

  it('ignores a double tap, but feed and sleep can run together', async () => {
    const [first, second] = await Promise.all([
      startLog({ kind: 'feed', detail: 'left' }),
      startLog({ kind: 'feed', detail: 'left' }),
    ]);
    expect([first, second].filter((saved) => saved !== null)).toHaveLength(1);
    expect(await startLog({ kind: 'sleep' })).not.toBeNull();
    expect(await db.logs.count()).toBe(2);
  });

  it('survives closing the app', async () => {
    const saved = await startLog({ kind: 'sleep' });
    db.close();
    await db.open();
    expect((await runningLog('sleep'))?.id).toBe(saved?.id);
  });

  it('undo of stop puts the log back to running', async () => {
    await startLog({ kind: 'sleep' });
    const stopped = await stopLog((await runningLog('sleep'))!);
    await stopped.undo();
    expect((await runningLog('sleep'))?.id).toBe(stopped.id);
  });

  it('rejects an amount for something that is not a feed', async () => {
    const { id } = await addLog(diaper(local(5, 8)));
    await expect(setAmount(id, 90)).rejects.toThrow();
  });
});

describe('history', () => {
  it('lists a local day newest first and counts a night by its start', async () => {
    await addLog(diaper(local(5, 0)));
    await addLog(sleep(local(5, 22), local(6, 1, 30)));
    await addLog(diaper(local(5, 12)));
    await addLog(diaper(local(6, 0)));
    expect((await logsOnDay('2027-03-05')).map((log) => log.started_at)).toEqual([
      local(5, 22), local(5, 12), local(5, 0),
    ]);
  });

  it('finds sleep that reaches into a day', async () => {
    await addLog(sleep(local(4, 22), local(5, 1, 30)));
    await addLog(sleep(local(4, 20), local(5, 0)));
    await addLog(diaper(local(4, 23)));
    await addLog(diaper(local(5, 8)));
    expect((await logsTouching('2027-03-05', '2027-03-05')).map((log) => log.started_at))
      .toEqual([local(5, 8), local(4, 22)]);
    expect(await logsTouching('2027-03-04', '2027-03-05')).toHaveLength(4);
    expect(await logsTouching('2027-03-06', '2027-03-06')).toEqual([]);
  });

  it('undoes add, edit and delete', async () => {
    const added = await addLog(diaper(local(5, 8)));
    const edited = await updateLog(added.id, sleep(local(5, 9), local(5, 10)));
    expect(await logsOnDay('2027-03-05')).toMatchObject([{ id: added.id, kind: 'sleep' }]);
    await edited.undo();
    expect(await logsOnDay('2027-03-05')).toMatchObject([diaper(local(5, 8))]);

    const deleted = await deleteLog(added.id);
    expect(await logsOnDay('2027-03-05')).toEqual([]);
    await deleted.undo();
    expect(await logsOnDay('2027-03-05')).toHaveLength(1);

    await added.undo();
    expect(await logsOnDay('2027-03-05')).toEqual([]);
    // Hidden, not removed: the other phone still has to learn about it.
    expect(await db.logs.count()).toBe(1);
  });

  it('skips deleted logs when looking for the last one', async () => {
    await addLog(diaper(local(5, 8)));
    const newer = await addLog(diaper(local(5, 9)));
    await deleteLog(newer.id);
    expect((await lastLog('diaper'))?.started_at).toBe(local(5, 8));
  });
});

describe('events', () => {
  it('sorts by day and time and includes both ends', async () => {
    for (const [date, time] of [['2027-03-31', '18:00'], ['2027-03-01', '10:00'], ['2027-03-31', '09:00'], ['2027-04-01', '08:00']] as const) {
      await addEvent({ title: 'x', date, time });
    }
    const found = await eventsBetween('2027-03-01', '2027-03-31');
    expect(found.map((event) => `${event.date} ${event.time}`)).toEqual([
      '2027-03-01 10:00', '2027-03-31 09:00', '2027-03-31 18:00',
    ]);
  });

  it('undoes edit and delete', async () => {
    const event = { title: 'Khám bé', date: '2027-03-31', time: '10:30' };
    const { id } = await addEvent(event);
    await (await updateEvent(id, { ...event, title: 'Khác' })).undo();
    await (await deleteEvent(id)).undo();
    expect(await eventsBetween('2027-03-31', '2027-03-31')).toMatchObject([event]);
  });
});

describe('activities', () => {
  const visible = async () => (await db.activities.toArray()).filter((activity) => activity.deleted_at === null);

  it('uses an existing name again, also after it was hidden', async () => {
    const id = await addActivity('Tắm');
    expect(await addActivity('tắm')).toBe(id);
    await hideActivity(id);
    expect(await visible()).toEqual([]);
    expect(await addActivity('Tắm')).toBe(id);
    expect(await visible()).toHaveLength(1);
  });

  it('renames, but not to a name that is taken', async () => {
    const id = await addActivity('Tắm');
    await addActivity('Vitamin D');
    expect(await renameActivity(id, 'vitamin d')).toBeNull();
    expect(await renameActivity(id, 'Tắm bé')).not.toBeNull();
    expect((await db.activities.get(id))?.name).toBe('Tắm bé');
  });
});
