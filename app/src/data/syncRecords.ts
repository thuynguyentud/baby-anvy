import type { Table } from 'dexie';
import { type BabyDb, SHARED_TABLES, type SharedTable } from './db';
import type { SyncFields } from './types';

export type SyncTable = SharedTable;
export type RemoteRow = Record<string, unknown> & { id: string; updated_at: string; synced_at: string };
/** The last row already read, in the order (synced_at, id). */
export interface PullPosition {
  synced_at: string;
  id: string;
}

/** The server. It keeps the newest `updated_at` of each record and stamps `synced_at`. */
export interface Remote {
  push(table: SyncTable, rows: Record<string, unknown>[]): Promise<void>;
  /** Rows after a position, ordered by synced_at and then id. */
  pull(table: SyncTable, after: PullPosition, limit: number): Promise<RemoteRow[]>;
}

const PUSH_SIZE = 200;
const PULL_SIZE = 500;
/** Re-read a little: a slow request can be stored later but carry an earlier synced_at. */
const OVERLAP_MS = 60_000;
const FIRST_ID = '00000000-0000-0000-0000-000000000000';
const TIMES = ['started_at', 'ended_at', 'updated_at', 'deleted_at'];

/** Sends this phone's changes, then fetches what other phones changed. Safe to repeat after any failure. */
export async function syncRecords(db: BabyDb, remote: Remote, userId: string): Promise<void> {
  for (const name of SHARED_TABLES) {
    const table = db.table<SyncFields, string>(name);
    await push(table, name, remote, userId);
    await pull(db, table, name, remote, userId);
  }
}

async function push(table: Table<SyncFields, string>, name: SyncTable, remote: Remote, userId: string) {
  const waiting = await table.where('pending').equals(1).toArray();
  for (let from = 0; from < waiting.length; from += PUSH_SIZE) {
    const batch = waiting.slice(from, from + PUSH_SIZE);
    await remote.push(name, batch.map((record) => toRow(record, name, userId)));
    await table.db.transaction('rw', table, async () => {
      for (const sent of batch) {
        const current = await table.get(sent.id);
        // Edited again while it was being sent: keep it waiting.
        if (!current || current.updated_at !== sent.updated_at) continue;
        const { pending, ...rest } = current;
        await table.put({ ...rest, user_id: userId });
      }
    });
  }
}

async function pull(db: BabyDb, table: Table<SyncFields, string>, name: SyncTable, remote: Remote, userId: string) {
  const key = `${userId}:${name}`;
  const cursor = await db.cursors.get(key);
  const start = cursor ? new Date(cursor.synced_at).getTime() - OVERLAP_MS : 0;
  let after: PullPosition = { synced_at: new Date(start).toISOString(), id: FIRST_ID };
  for (;;) {
    const rows = await remote.pull(name, after, PULL_SIZE);
    const last = rows.at(-1);
    if (!last) return;
    after = { synced_at: last.synced_at, id: last.id };
    await db.transaction('rw', table, db.cursors, async () => {
      for (const row of rows) {
        const incoming = fromRow(row);
        const current = await table.get(incoming.id);
        if (!current || current.updated_at < incoming.updated_at) await table.put(incoming);
      }
      await db.cursors.put({ key, synced_at: last.synced_at });
    });
    if (rows.length < PULL_SIZE) return;
  }
}

function toRow(record: SyncFields, name: SyncTable, userId: string): Record<string, unknown> {
  const { pending, ...row } = record;
  // Every row of a batch needs the same columns; only "other" logs have these two.
  return { ...(name === 'logs' && { note: null, activity_id: null }), ...row, user_id: userId };
}

/** Back to the phone's format: times as Date.toISOString() writes them, so they still sort as text. */
function fromRow({ synced_at, ...row }: RemoteRow): SyncFields {
  const record: Record<string, unknown> = { ...row };
  for (const field of TIMES) {
    const value = record[field];
    if (typeof value === 'string') record[field] = new Date(value).toISOString();
  }
  for (const field of ['note', 'activity_id']) {
    if (record[field] === null) delete record[field];
  }
  return record as unknown as SyncFields;
}
