import type { Table } from 'dexie';
import { newId } from './id';
import { createRecord, editRecord, setDeleted } from './records';
import type { SyncFields } from './types';

/** Reverts one saved change. Pass it to the toast's undo button. */
export type Undo = () => Promise<void>;
export interface Saved {
  id: string;
  undo: Undo;
}

export async function insert<C extends object>(table: Table<C & SyncFields, string>, content: C): Promise<Saved> {
  const record = createRecord(content, newId(), new Date());
  await table.add(record);
  return { id: record.id, undo: () => mark(table, record.id, true) };
}

export async function replace<C extends object>(
  table: Table<C & SyncFields, string>,
  id: string,
  content: C,
): Promise<Saved> {
  const old = await table.db.transaction('rw', table, async () => {
    const current = await mustGet(table, id);
    await table.put(editRecord(current, content, new Date()));
    return current;
  });
  const undo = () =>
    table.db.transaction('rw', table, async () => {
      const current = await mustGet(table, id);
      // editRecord overwrites the identity and sync fields carried by `old`.
      await table.put(editRecord(current, old as C, new Date()));
    });
  return { id, undo };
}

export async function remove<R extends SyncFields>(table: Table<R, string>, id: string): Promise<Saved> {
  await mark(table, id, true);
  return { id, undo: () => mark(table, id, false) };
}

/** Shows a deleted record again. */
export const restore = <R extends SyncFields>(table: Table<R, string>, id: string): Promise<void> => mark(table, id, false);

async function mark<R extends SyncFields>(table: Table<R, string>, id: string, deleted: boolean): Promise<void> {
  await table.db.transaction('rw', table, async () => {
    await table.put(setDeleted(await mustGet(table, id), deleted, new Date()));
  });
}

async function mustGet<R>(table: Table<R, string>, id: string): Promise<R> {
  const record = await table.get(id);
  if (!record) throw new Error(`No record ${id} in ${table.name}`);
  return record;
}
