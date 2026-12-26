import Dexie, { type Table } from 'dexie';
import type { Activity, CalendarEvent, Log, Measurement } from './types';

/** How far this phone has read each server table. */
export interface Cursor {
  key: string;
  synced_at: string;
}

/** Every table that is shared between phones. Activities come first, so a new log finds its name. */
export const SHARED_TABLES = ['activities', 'logs', 'events', 'measurements'] as const;
export type SharedTable = (typeof SHARED_TABLES)[number];

export class BabyDb extends Dexie {
  logs!: Table<Log, string>;
  events!: Table<CalendarEvent, string>;
  activities!: Table<Activity, string>;
  measurements!: Table<Measurement, string>;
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
    this.version(3).stores({
      activities: 'id, pending',
      measurements: 'id, date, pending',
    });
  }
}

export const db = new BabyDb();
