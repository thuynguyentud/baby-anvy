import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BabyDb } from './db';
import { insert, remove, replace } from './store';
import { type Remote, type RemoteRow, syncRecords, type SyncTable } from './syncRecords';
import type { ActivityContent, DiaperContent, EventContent, LogContent, MeasurementContent } from './types';

const USER = 'user-1';
const diaper: DiaperContent = {
  kind: 'diaper', detail: 'wet', started_at: '2027-03-31T08:00:00.000Z', ended_at: null, amount_ml: null,
};
const event: EventContent = { title: 'Khám bé', date: '2027-03-31', time: '10:30' };

/** Behaves like supabase/schema.sql: newest edit wins, one synced_at per batch, times in Postgres format. */
class FakeServer implements Remote {
  rows = {
    activities: new Map<string, RemoteRow>(), logs: new Map<string, RemoteRow>(),
    events: new Map<string, RemoteRow>(), measurements: new Map<string, RemoteRow>(),
  };
  clock = Date.UTC(2027, 2, 31, 12);
  offline = false;
  loseAnswer = false;
  duringPush: (() => Promise<unknown>) | null = null;

  async push(table: SyncTable, rows: Record<string, unknown>[]) {
    if (this.offline) throw new Error('offline');
    const synced_at = postgres(new Date(this.clock += 1000).toISOString());
    for (const row of rows as RemoteRow[]) {
      const old = this.rows[table].get(row.id);
      if (old && new Date(row.updated_at) <= new Date(old.updated_at)) continue;
      const stored = { ...row, synced_at };
      for (const field of ['started_at', 'ended_at', 'updated_at', 'deleted_at']) {
        const value = row[field];
        if (typeof value === 'string') Object.assign(stored, { [field]: postgres(value) });
      }
      this.rows[table].set(row.id, stored);
    }
    await this.duringPush?.();
    if (this.loseAnswer) throw new Error('connection lost');
  }

  async pull(table: SyncTable, after: { synced_at: string; id: string }, limit: number) {
    if (this.offline) throw new Error('offline');
    const time = (row: { synced_at: string }) => new Date(row.synced_at).getTime();
    return [...this.rows[table].values()]
      .filter((row) => time(row) > time(after) || (time(row) === time(after) && row.id > after.id))
      .sort((a, b) => time(a) - time(b) || (a.id < b.id ? -1 : 1))
      .slice(0, limit);
  }
}
const postgres = (instant: string) => instant.replace(/\.?0*Z$/, '+00:00');

let server: FakeServer;
let mum: BabyDb;
let dad: BabyDb;
const sync = (db: BabyDb) => syncRecords(db, server, USER);
const addTo = (db: BabyDb, log: LogContent = diaper) => insert<LogContent>(db.logs, log);
const waiting = (db: BabyDb) => db.logs.where('pending').equals(1).count();
const later = () => new Promise((resolve) => setTimeout(resolve, 5));

beforeEach(() => {
  server = new FakeServer();
  mum = new BabyDb('mum');
  dad = new BabyDb('dad');
});
afterEach(async () => {
  await mum.delete();
  await dad.delete();
});

describe('two phones', () => {
  it('see the same records, in the same format', async () => {
    const { id } = await addTo(mum);
    await addTo(mum, { ...diaper, kind: 'other', detail: null, note: 'Tắm' });
    const bath = await insert<ActivityContent>(mum.activities, { name: 'Tắm' });
    await addTo(mum, { ...diaper, kind: 'other', detail: null, activity_id: bath.id });
    await insert<MeasurementContent>(mum.measurements, { date: '2027-03-31', weight_g: 3450, length_mm: null });
    await insert<EventContent>(mum.events, event);
    await sync(mum);
    await sync(dad);
    expect(await dad.logs.orderBy('id').toArray()).toEqual(await mum.logs.orderBy('id').toArray());
    expect(await dad.activities.toArray()).toEqual(await mum.activities.toArray());
    expect(await dad.measurements.toArray()).toEqual(await mum.measurements.toArray());
    expect(await dad.events.toArray()).toEqual(await mum.events.toArray());
    expect(await dad.logs.get(id)).toMatchObject({ ...diaper, user_id: USER });
    expect(await waiting(mum)).toBe(0);
  });

  it('keep records made offline on both sides', async () => {
    await addTo(mum);
    await addTo(dad);
    server.offline = true;
    await expect(sync(mum)).rejects.toThrow();
    expect(await waiting(mum)).toBe(1);
    server.offline = false;
    await sync(mum);
    await sync(dad);
    await sync(mum);
    expect(await mum.logs.count()).toBe(2);
    expect(await dad.logs.count()).toBe(2);
  });

  it('do not duplicate a record when the answer gets lost', async () => {
    await addTo(mum);
    server.loseAnswer = true;
    await expect(sync(mum)).rejects.toThrow();
    server.loseAnswer = false;
    await sync(mum);
    await sync(dad);
    expect(server.rows.logs.size).toBe(1);
    expect(await dad.logs.count()).toBe(1);
    expect(await waiting(mum)).toBe(0);
  });

  it('keep the newest edit, whichever phone sends first', async () => {
    const { id } = await addTo(mum);
    await sync(mum);
    await sync(dad);
    await replace<LogContent>(mum.logs, id, { ...diaper, detail: 'dirty' });
    await later();
    await replace<LogContent>(dad.logs, id, { ...diaper, detail: 'both' });
    await sync(dad);
    await sync(mum);
    await sync(dad);
    expect((await mum.logs.get(id))?.detail).toBe('both');
    expect((await dad.logs.get(id))?.detail).toBe('both');
  });

  it('pass on delete and undo', async () => {
    const { id } = await addTo(mum);
    await sync(mum);
    await sync(dad);
    const deleted = await remove(dad.logs, id);
    await sync(dad);
    await sync(mum);
    expect((await mum.logs.get(id))?.deleted_at).not.toBeNull();
    await deleted.undo();
    await sync(dad);
    await sync(mum);
    expect((await mum.logs.get(id))?.deleted_at).toBeNull();
  });
});

it('keeps an edit made while the record was being sent', async () => {
  const { id } = await addTo(mum);
  server.duringPush = async () => {
    server.duringPush = null;
    await later();
    await replace<LogContent>(mum.logs, id, { ...diaper, detail: 'both' });
  };
  await sync(mum);
  expect(await waiting(mum)).toBe(1);
  await sync(mum);
  await sync(dad);
  expect((await dad.logs.get(id))?.detail).toBe('both');
});

it('reads more than one page', async () => {
  for (let i = 0; i < 1100; i++) await addTo(mum);
  await sync(mum);
  await sync(dad);
  expect(await dad.logs.count()).toBe(1100);
});

it('sends what was recorded before sync existed', async () => {
  const old = new Dexie('old-phone');
  old.version(1).stores({ logs: 'id, started_at, [kind+started_at], updated_at', events: 'id, date, updated_at' });
  await old.table('logs').add({
    ...diaper, id: 'a', updated_at: diaper.started_at, deleted_at: null, user_id: null,
  });
  old.close();
  const upgraded = new BabyDb('old-phone');
  await sync(upgraded);
  expect(server.rows.logs.size).toBe(1);
  await upgraded.delete();
});
