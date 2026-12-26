import { db } from './db';
import { insert, remove, replace, restore, type Saved } from './store';
import type { Activity, ActivityContent } from './types';
import { useLive } from './useLive';

const sameName = (a: string, b: string) => a.toLocaleLowerCase() === b.toLocaleLowerCase();

/** Adds an activity and returns its id. A name that already exists is used again, also when it was hidden. */
export function addActivity(name: string): Promise<string> {
  return db.transaction('rw', db.activities, async () => {
    const same = (await db.activities.toArray()).filter((activity) => sameName(activity.name, name));
    const found = same.find((activity) => activity.deleted_at === null) ?? same[0];
    if (!found) return (await insert<ActivityContent>(db.activities, { name })).id;
    if (found.deleted_at !== null) await restore(db.activities, found.id);
    return found.id;
  });
}

/** Null when another activity already has this name. */
export function renameActivity(id: string, name: string): Promise<Saved | null> {
  return db.transaction('rw', db.activities, async () => {
    const taken = await db.activities
      .filter((other) => other.id !== id && other.deleted_at === null && sameName(other.name, name)).count();
    return taken > 0 ? null : replace<ActivityContent>(db.activities, id, { name });
  });
}

export const hideActivity = (id: string): Promise<Saved> => remove(db.activities, id);

/** By name, including hidden ones, because old logs still need their names. */
export const useActivities = (): Activity[] | undefined =>
  useLive(async () => (await db.activities.toArray()).sort((a, b) => a.name.localeCompare(b.name)), []);
