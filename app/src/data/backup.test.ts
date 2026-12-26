import 'fake-indexeddb/auto';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { BadBackup, exportBackup, importBackup } from './backup';
import { BabyDb, SHARED_TABLES } from './db';
import { insert, remove, replace } from './store';
import type { ActivityContent, EventContent, LogContent, MeasurementContent } from './types';

const NOW = new Date('2027-04-01T10:00:00Z');
const diaper: LogContent = {
  kind: 'diaper', detail: 'wet', started_at: '2027-03-31T08:00:00.000Z', ended_at: null, amount_ml: null,
};
let old: BabyDb;
let fresh: BabyDb;

beforeEach(() => {
  old = new BabyDb('old');
  fresh = new BabyDb('fresh');
});
afterEach(async () => {
  await old.delete();
  await fresh.delete();
});

const all = async (db: BabyDb) =>
  Promise.all(SHARED_TABLES.map((name) => db.table(name).orderBy('id').toArray()));
const later = () => new Promise((resolve) => setTimeout(resolve, 5));

it('brings everything back after a new installation', async () => {
  const bath = await insert<ActivityContent>(old.activities, { name: 'Tắm' });
  await insert<LogContent>(old.logs, diaper);
  await insert<LogContent>(old.logs, {
    kind: 'other', detail: null, started_at: diaper.started_at, ended_at: null, amount_ml: null, activity_id: bath.id,
  });
  await insert<EventContent>(old.events, { title: 'Khám bé', date: '2027-04-02', time: '10:30' });
  await insert<MeasurementContent>(old.measurements, { date: '2027-04-01', weight_g: 3450, length_mm: null });
  const deleted = await insert<LogContent>(old.logs, diaper);
  await remove(old.logs, deleted.id);

  const file = await exportBackup(old, NOW);
  expect(await importBackup(fresh, file)).toBe(6);
  expect(await all(fresh)).toEqual(await all(old));
  expect(await importBackup(fresh, file)).toBe(0);
});

it('keeps newer edits on the phone', async () => {
  const { id } = await insert<LogContent>(old.logs, diaper);
  const file = await exportBackup(old, NOW);
  await later();
  await replace<LogContent>(old.logs, id, { ...diaper, detail: 'both' });
  expect(await importBackup(old, file)).toBe(0);
  expect((await old.logs.get(id))?.detail).toBe('both');
});

it('refuses other and damaged files without changing anything', async () => {
  await insert<LogContent>(old.logs, diaper);
  const file = await exportBackup(old, NOW);
  const damaged = [
    '', '{}', '[]', 'null', file.slice(0, -5), file.replace('"baby-anvy"', '"x"'), file.replace('"wet"', '"left"'),
    file.replace(diaper.started_at, 'yesterday'), file.replace('"diaper"', '"toString"'), file.replace('"events":[]', '"events":[{}]'),
  ];
  for (const text of damaged) await expect(importBackup(fresh, text)).rejects.toThrow(BadBackup);
  expect(await fresh.logs.count()).toBe(0);
});
