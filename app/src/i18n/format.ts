import type { DayKey } from '../data/types';
import { type Lang, useLang } from '../data/device';

const LOCALE: Record<Lang, string> = { vi: 'vi-VN', en: 'en-GB', de: 'de-DE' };
const UNITS: Record<Lang, { h: string; m: string }> = {
  vi: { h: 'g', m: 'p' },
  en: { h: 'h', m: 'm' },
  de: { h: 'h', m: 'm' },
};

const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
// Noon keeps the date the same in every time zone rule.
const atNoon = (day: DayKey) => new Date(`${day}T12:00`);

/** 2g 10p, 45p. Negative durations count as zero. */
export function formatDuration(ms: number, lang: Lang): string {
  const minutes = Math.max(0, Math.floor(ms / 60_000));
  const hours = Math.floor(minutes / 60);
  const { h, m } = UNITS[lang];
  return hours > 0 ? `${hours}${h} ${minutes % 60}${m}` : `${minutes}${m}`;
}

/** Running timer: 4:05, 1:04:05. */
export function formatTimer(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  const two = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(seconds / 3600);
  const m = Math.floor(seconds / 60) % 60;
  return h > 0 ? `${h}:${two(m)}:${two(seconds % 60)}` : `${m}:${two(seconds % 60)}`;
}

/** Thứ Tư, 31 tháng 3 */
export function formatDay(day: DayKey, lang: Lang): string {
  const options = { weekday: 'long', day: 'numeric', month: 'long' } as const;
  return capitalise(new Intl.DateTimeFormat(LOCALE[lang], options).format(atNoon(day)));
}

/** T4 31/3, Wed 31/03, Mi 31.3. */
export function formatShortDay(day: DayKey, lang: Lang): string {
  const weekday = weekdayNames(lang)[(atNoon(day).getDay() + 6) % 7];
  return `${weekday} ${formatDayMonth(day, lang)}`;
}

/** 31/3, 31/03, 31.3. */
export function formatDayMonth(day: DayKey, lang: Lang): string {
  return new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'numeric' }).format(atNoon(day));
}

/** 31/3/2027, 31/03/2027, 31.3.2027 */
export function formatDate(day: DayKey, lang: Lang): string {
  return new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'numeric', year: 'numeric' }).format(atNoon(day));
}

/** 8,3 or 8.3, with up to `decimals` digits after the comma. */
export function formatNumber(value: number, lang: Lang, decimals: number): string {
  return new Intl.NumberFormat(LOCALE[lang], { maximumFractionDigits: decimals }).format(value);
}

/** Tháng 3 năm 2027. `month` is 1 to 12. */
export function formatMonth(year: number, month: number, lang: Lang): string {
  const options = { month: 'long', year: 'numeric' } as const;
  return capitalise(new Intl.DateTimeFormat(LOCALE[lang], options).format(new Date(year, month - 1, 1)));
}

/** Monday to Sunday: T2 ... CN, Mon ... Sun, Mo ... So. */
export function weekdayNames(lang: Lang): string[] {
  const format = new Intl.DateTimeFormat(LOCALE[lang], { weekday: lang === 'vi' ? 'narrow' : 'short' });
  // 1 January 2024 was a Monday.
  return Array.from({ length: 7 }, (_, i) => format.format(new Date(2024, 0, 1 + i)));
}

export function useFormat() {
  const [lang] = useLang();
  return {
    duration: (ms: number) => formatDuration(ms, lang),
    timer: formatTimer,
    day: (day: DayKey) => formatDay(day, lang),
    shortDay: (day: DayKey) => formatShortDay(day, lang),
    dayMonth: (day: DayKey) => formatDayMonth(day, lang),
    date: (day: DayKey) => formatDate(day, lang),
    number: (value: number, decimals: number) => formatNumber(value, lang, decimals),
    month: (year: number, month: number) => formatMonth(year, month, lang),
    weekdays: () => weekdayNames(lang),
  };
}
