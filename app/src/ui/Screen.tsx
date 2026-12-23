import type { ReactNode } from 'react';
import { ToastSlot } from './Toast';
import css from './ui.module.css';

interface Props {
  title: string;
  subtitle?: string;
  /** Header buttons. The title is centred when there is one on the left. */
  left?: ReactNode;
  right?: ReactNode;
  /** Distance of the toast from the bottom of the screen, to keep it off the buttons there. */
  toastBottom?: number;
  children: ReactNode;
}

/** Header, content and toast of one screen. The bottom bar belongs to the app frame. */
export function Screen({ title, subtitle, left, right, toastBottom = 68, children }: Props) {
  return (
    <div className={css.screen}>
      <header className={css.header}>
        {left}
        <div className={`${css.heading} ${left ? css.centred : ''}`}>
          <h1>{title}</h1>
          {subtitle && <div className={css.muted}>{subtitle}</div>}
        </div>
        {right ?? (left && <span className={css.spacer} />)}
      </header>
      <main className={css.main}>{children}</main>
      <ToastSlot bottom={toastBottom} />
    </div>
  );
}
