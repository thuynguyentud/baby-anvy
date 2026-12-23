import type { EventContent } from '../../data/types';

const DURATION_MS = 60 * 60_000;

/** Google Calendar's new-event page, filled in with the event. */
export function googleCalendarUrl({ title, date, time }: EventContent): string {
  // The times go out without a zone, so Google shows exactly these digits. UTC is only used
  // to add the duration: there every day has 24 hours and the end is always after the start.
  const start = new Date(`${date}T${time}:00Z`);
  const end = new Date(start.getTime() + DURATION_MS);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${compact(start)}/${compact(end)}`,
  });
  return `https://calendar.google.com/calendar/render?${params.toString().replaceAll('+', '%20')}`;
}

/** 20270331T090000 */
const compact = (date: Date) => date.toISOString().slice(0, 19).replace(/[-:]/g, '');
