import { db } from './db';
import { insert, remove, replace, type Saved } from './store';
import { monthBounds } from './time';
import type { CalendarEvent, DayKey, EventContent } from './types';
import { useLive } from './useLive';

export const addEvent = (event: EventContent): Promise<Saved> => insert<EventContent>(db.events, event);
export const updateEvent = (id: string, event: EventContent): Promise<Saved> =>
  replace<EventContent>(db.events, id, event);
export const deleteEvent = (id: string): Promise<Saved> => remove(db.events, id);

export async function eventsBetween(first: DayKey, last: DayKey): Promise<CalendarEvent[]> {
  const events = await db.events.where('date').between(first, last, true, true).toArray();
  return events
    .filter((event) => event.deleted_at === null)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

/** Events of one day, earliest first. */
export const useEventsOnDay = (day: DayKey) => useLive(() => eventsBetween(day, day), [day]);

/** Events of one month, earliest first. `month` is 1 to 12. */
export function useEventsInMonth(year: number, month: number): CalendarEvent[] | undefined {
  return useLive(() => {
    const { first, last } = monthBounds(year, month);
    return eventsBetween(first, last);
  }, [year, month]);
}
