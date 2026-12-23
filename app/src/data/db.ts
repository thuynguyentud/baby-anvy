import Dexie, { type Table } from 'dexie';
import type { CalendarEvent, Log } from './types';

/** How far this phone has read each server table. */
export interface Cursor {
  key: string;
  synced_at: string;
}

export class BabyDb extends Dexie {
  logs!: Table<Log, string>;
  events!: Table<CalendarEvent, string>;
  cursors!: Table<Cursor, string>;

  constructor(name = 'baby-anvy') {
    super(name);
    this.version(1).stores({
      logs: 'id, started_at, [kind+started_at], updated_at',
      events: 'id, date, updated_at',
    });
    // Everything recorded before sync existed still has to be sent.
    this.version(2).stores({
      logs: 'id, started_at, [kind+started_at], updated_at, pending',
      events: 'id, date, updated_at, pending',
      cursors: 'key',
    }).upgrade(async (tx) => {
      await tx.table('logs').toCollection().modify({ pending: 1 });
      await tx.table('events').toCollection().modify({ pending: 1 });
    });
  }
}

export const db = new BabyDb();
