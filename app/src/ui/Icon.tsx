import css from './ui.module.css';

const PATHS = {
  feed: 'M10 2h4M9 6h6l1 4v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10zM12 2v4M8 14h4M8 18h4',
  sleep: 'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z',
  diaper: 'M3 6h18v4c-4 0-6 4-6 8H9c0-4-2-8-6-8zM3 10h4M17 10h4',
  other: 'M5 4h14v11l-5 5H5zM14 20v-5h5M8 8h8M8 12h5',
  today: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  calendar: 'M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM4 10h16M8 3v4M16 3v4',
  history: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  previous: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  add: 'M12 5v14M5 12h14',
} as const;

export type IconName = keyof typeof PATHS;

/** Decorative: put the meaning in the text or label next to it. */
export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  return (
    <svg className={css.icon} viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
