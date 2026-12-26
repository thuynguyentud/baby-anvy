import { describe, expect, it } from 'vitest';
import { deviceLang, LANGS } from '../data/device';
import { formatDate, formatDay, formatDuration, formatMonth, formatNumber, formatShortDay, formatTimer, weekdayNames } from './format';

type Messages = Record<string, Record<string, string>>;
const files = import.meta.glob<Record<string, Messages>>(['./*.ts', '!./index.ts', '!./format.ts', '!./*.test.ts'], {
  eager: true,
});

describe('messages', () => {
  it('finds the message files', () => expect(Object.keys(files).length).toBeGreaterThanOrEqual(5));

  for (const [file, exports] of Object.entries(files)) {
    it(`${file} is complete in every language`, () => {
      for (const messages of Object.values(exports)) {
        const keys = Object.keys(messages.vi ?? {}).sort();
        for (const lang of LANGS) {
          expect(Object.keys(messages[lang] ?? {}).sort()).toEqual(keys);
          expect(Object.values(messages[lang] ?? {}).filter((text) => !text.trim())).toEqual([]);
        }
      }
    });
  }
});

describe('format', () => {
  it('formats durations', () => {
    expect(formatDuration(130 * 60_000, 'vi')).toBe('2g 10p');
    expect(formatDuration(59_999, 'en')).toBe('0m');
    expect(formatDuration(60 * 60_000, 'de')).toBe('1h 0m');
    expect(formatDuration(-5, 'vi')).toBe('0p');
  });

  it('formats timers', () => {
    expect(formatTimer(245_000)).toBe('4:05');
    expect(formatTimer(3_845_000)).toBe('1:04:05');
  });

  it('formats dates in each language', () => {
    expect(formatDay('2027-03-31', 'vi')).toBe('Thứ Tư, 31 tháng 3');
    expect(formatDay('2027-03-31', 'de')).toBe('Mittwoch, 31. März');
    expect(formatDay('2027-03-31', 'en')).toMatch(/^Wednesday,? 31 March$/);
    expect(formatShortDay('2027-03-31', 'vi')).toBe('T4 31/3');
    expect(formatShortDay('2027-03-28', 'de')).toBe('So 28.3.');
    expect(formatDate('2027-03-31', 'vi')).toBe('31/3/2027');
    expect(formatNumber(8.26, 'vi', 1)).toBe('8,3');
    expect(formatNumber(3, 'en', 1)).toBe('3');
    expect(formatMonth(2027, 3, 'en')).toBe('March 2027');
    expect(weekdayNames('vi')).toEqual(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']);
  });

  it('picks the language of the phone, else Vietnamese', () => {
    expect(deviceLang(['fr-FR', 'de-AT'])).toBe('de');
    expect(deviceLang(['fr'])).toBe('vi');
  });
});
