import Dexie, { type Table } from 'dexie';
import type { CalendarEvent, Log } from './types';

class BabyDb extends Dexie {
  logs!: Table<Log, string>;
  events!: Table<CalendarEvent, string>;

  constructor() {
    super('baby-anvy');
    this.version(1).stores({
      logs: 'id, started_at, [kind+started_at], updated_at',
      events: 'id, date, updated_at',
    });
  }
}

export const db = new BabyDb();
