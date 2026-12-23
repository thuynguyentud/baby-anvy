import { describe, expect, it } from 'vitest';
import { googleCalendarUrl } from './googleCalendar';

const paramsOf = (title: string, date: string, time: string) =>
  new URL(googleCalendarUrl({ title, date, time })).searchParams;

describe('Google Calendar link', () => {
  it('opens the new-event page with only the name and the time', () => {
    const url = new URL(googleCalendarUrl({ title: 'Khám', date: '2027-03-31', time: '09:05' }));
    expect(url.origin + url.pathname).toBe('https://calendar.google.com/calendar/render');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      action: 'TEMPLATE', text: 'Khám', dates: '20270331T090500/20270331T100500',
    });
  });

  it('keeps the exact name', () => {
    for (const title of ['Khám định kỳ tháng đầu', 'Bà & ông #1 + 50% = ?', 'Größe messen 👶🏽', 'a/b "c" <d>']) {
      expect(paramsOf(title, '2027-03-31', '09:00').get('text')).toBe(title);
    }
    expect(googleCalendarUrl({ title: 'a b+c', date: '2027-03-31', time: '09:00' })).toContain('text=a%20b%2Bc&');
  });

  it('ends on the next day just before midnight', () => {
    expect(paramsOf('x', '2027-12-31', '23:59').get('dates')).toBe('20271231T235900/20280101T005900');
  });

  it('keeps the local time when the clocks change', () => {
    // Germany skips 02:00-03:00 on 28 March 2027 and repeats it on 31 October 2027.
    expect(paramsOf('x', '2027-03-28', '02:30').get('dates')).toBe('20270328T023000/20270328T033000');
    expect(paramsOf('x', '2027-03-28', '03:00').get('dates')).toBe('20270328T030000/20270328T040000');
    expect(paramsOf('x', '2027-10-31', '02:30').get('dates')).toBe('20271031T023000/20271031T033000');
  });
});
