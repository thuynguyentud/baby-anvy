import type { ReactNode } from 'react';
import type { DayKey } from '../data/types';
import { Icon } from './Icon';
import { NoodleBowl } from './NoodleBowl';
import { ToastSlot } from './Toast';
import css from './ui.module.css';

interface Props {
  title: string;
  subtitle?: string;
  /** Shows the app logo before the title. */
  logo?: boolean;
  /** Header buttons. The title is centred when there is one on the left. */
  left?: ReactNode;
  right?: ReactNode;
  /** Makes the heading open a date picker. */
  dayPicker?: { label: string; value: DayKey; max: DayKey; onChange: (day: DayKey) => void };
  /** Distance of the toast from the bottom of the screen, to keep it off the buttons there. */
  toastBottom?: number;
  children: ReactNode;
}

/** Header, content and toast of one screen. The bottom bar belongs to the app frame. */
export function Screen({ title, subtitle, logo = false, left, right, dayPicker, toastBottom = 68, children }: Props) {
  return (
    <div className={css.screen}>
      <header className={css.header}>
        {logo && <span className={css.logo}><NoodleBowl small /></span>}
        {left}
        <div className={`${css.heading} ${left ? css.centred : ''} ${dayPicker ? css.dayPicker : ''}`}>
          <h1>{title}{dayPicker && <Icon name="calendar" size={20} />}</h1>
          {subtitle && <div className={css.muted}>{subtitle}</div>}
          {dayPicker && (
            <input
              type="date"
              aria-label={dayPicker.label}
              value={dayPicker.value}
              max={dayPicker.max}
              onChange={(event) => { if (event.target.value) dayPicker.onChange(event.target.value); }}
              // On a computer only the small icon, invisible here, would open it.
              onClick={(event) => { try { event.currentTarget.showPicker(); } catch {} }}
            />
          )}
        </div>
        {right ?? (left && <span className={css.spacer} />)}
      </header>
      <main className={css.main}>{children}</main>
      <ToastSlot bottom={toastBottom} />
    </div>
  );
}
