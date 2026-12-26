import { type BabyDb, SHARED_TABLES, type SharedTable } from './db';
import { isTimeOfDay } from './time';
import type { SyncFields } from './types';

const APP = 'baby-anvy';
type Tables = Record<SharedTable, SyncFields[]>;

/** The file is not a backup of this app, or a record in it is damaged. */
export class BadBackup extends Error {}

/** Everything on this phone as text, hidden records too: otherwise an import could bring back deleted ones. */
export async function exportBackup(db: BabyDb, now: Date): Promise<string> {
  const tables = {} as Tables;
  await db.transaction('r', SHARED_TABLES.map((name) => db.table(name)), async () => {
    for (const name of SHARED_TABLES) {
      const records = await db.table<SyncFields>(name).toArray();
      // The account and what is waiting to be sent belong to this phone, not to the file.
      tables[name] = records.map(({ pending, ...record }) => ({ ...record, user_id: null }));
    }
  });
  return JSON.stringify({ app: APP, version: 1, exported_at: now.toISOString(), ...tables });
}

/**
 * Adds the records of a backup and returns how many were new or newer. The newest edit of a record wins, so nothing
 * on this phone is lost and importing twice changes nothing. Throws BadBackup before changing anything.
 */
export async function importBackup(db: BabyDb, text: string): Promise<number> {
  const tables = parse(text);
  return db.transaction('rw', SHARED_TABLES.map((name) => db.table(name)), async () => {
    let count = 0;
    for (const name of SHARED_TABLES) {
      const table = db.table<SyncFields, string>(name);
      for (const record of tables[name]) {
        const current = await table.get(record.id);
        if (current && current.updated_at >= record.updated_at) continue;
        await table.put({ ...record, user_id: current?.user_id ?? null, pending: 1 });
        count += 1;
      }
    }
    return count;
  });
}

type Check = (value: unknown) => boolean;
const text = (max: number): Check => (value) => typeof value === 'string' && value !== '' && [...value].length <= max;
const matches = (pattern: RegExp): Check => (value) => typeof value === 'string' && pattern.test(value);
const optional = (check: Check): Check => (value) => value === undefined || value === null || check(value);
const isId = matches(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);
/** Exactly as Date.toISOString() writes it, because records are compared as text. */
const isInstant: Check = (value) =>
  typeof value === 'string' && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString() === value;
const isDay: Check = (value) => matches(/^\d{4}-\d\d-\d\d$/)(value) && isInstant(`${String(value)}T00:00:00.000Z`);
const isWhole: Check = (value) => Number.isInteger(value) && (value as number) > 0;

const DETAILS: Record<string, unknown[]> = {
  feed: ['left', 'right', 'bottle'], diaper: ['wet', 'dirty', 'both'], sleep: [null], other: [null],
};

/** The same conditions as in supabase/: one record the server refuses would stop all syncing. */
const CHECKS: Record<SharedTable, (record: Record<string, unknown>) => boolean> = {
  activities: ({ name }) => text(30)(name),
  logs: ({ kind, detail, started_at, ended_at, amount_ml, note, activity_id }) =>
    typeof kind === 'string' && Object.hasOwn(DETAILS, kind) && DETAILS[kind]!.includes(detail)
    && isInstant(started_at) && optional(isInstant)(ended_at) && optional(isWhole)(amount_ml)
    && (kind === 'other'
      ? optional(text(200))(note) && optional(isId)(activity_id) && Boolean(note ?? activity_id)
      : note === undefined && activity_id === undefined),
  events: ({ title, date, time }) => text(Infinity)(title) && isDay(date) && typeof time === 'string' && isTimeOfDay(time),
  measurements: ({ date, weight_g, length_mm }) =>
    isDay(date) && optional(isWhole)(weight_g) && optional(isWhole)(length_mm) && Boolean(weight_g ?? length_mm),
};

/** Only these are kept; a column the server does not know would stop all syncing too. */
const FIELDS: Record<SharedTable, string[]> = {
  activities: ['name'],
  logs: ['kind', 'started_at', 'ended_at', 'detail', 'amount_ml', 'note', 'activity_id'],
  events: ['title', 'date', 'time'],
  measurements: ['date', 'weight_g', 'length_mm'],
};

function parse(source: string): Tables {
  let file: unknown;
  try {
    file = JSON.parse(source);
  } catch {
    throw new BadBackup('Not JSON');
  }
  if (!isObject(file) || file.app !== APP || file.version !== 1) throw new BadBackup('Not a backup of this app');
  const tables = {} as Tables;
  for (const name of SHARED_TABLES) {
    const records = file[name];
    if (!Array.isArray(records)) throw new BadBackup(`No ${name}`);
    tables[name] = records.map((record: unknown) => {
      if (!isObject(record) || !isId(record.id) || !isInstant(record.updated_at)
        || !optional(isInstant)(record.deleted_at) || !CHECKS[name](record)) throw new BadBackup(`Damaged record in ${name}`);
      const kept = ['id', 'updated_at', 'deleted_at', ...FIELDS[name]].filter((field) => record[field] !== undefined);
      return Object.fromEntries(kept.map((field) => [field, record[field]])) as unknown as SyncFields;
    });
  }
  return tables;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
