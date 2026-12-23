import { useSyncExternalStore } from 'react';

// Settings that stay on this phone and are never synced.

export const LANGS = ['vi', 'en', 'de'] as const;
export type Lang = (typeof LANGS)[number];
export const THEMES = ['day', 'night'] as const;
export type Theme = (typeof THEMES)[number];

function setting<T extends string>(key: string, allowed: readonly T[], fallback: () => T) {
  const listeners = new Set<() => void>();
  // Kept in memory too, so the choice still applies when storage is blocked.
  let value: T | undefined;
  const read = (): T => {
    if (value === undefined) {
      let stored: string | null = null;
      try {
        stored = localStorage.getItem(key);
      } catch {}
      value = allowed.find((option) => option === stored) ?? fallback();
    }
    return value;
  };
  const write = (next: T) => {
    value = next;
    try {
      localStorage.setItem(key, next);
    } catch {}
    listeners.forEach((listener) => listener());
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  };
  return () => [useSyncExternalStore(subscribe, read), write] as const;
}

/** First visit: the phone's language if the app has it, otherwise Vietnamese. */
export function deviceLang(preferred: readonly string[]): Lang {
  for (const tag of preferred) {
    const match = LANGS.find((lang) => tag.toLowerCase().split('-')[0] === lang);
    if (match) return match;
  }
  return 'vi';
}

export const useLang = setting<Lang>('lang', LANGS, () => deviceLang(navigator.languages));
export const useTheme = setting<Theme>('theme', THEMES, () => 'day');
