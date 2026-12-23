import { useEffect } from 'react';
import { NoodleBowl } from '../ui';
import css from './app.module.css';

const VISIBLE_MS = 1000;

/** Greeting at every start of the app. The text is the same in every language. A tap skips it. */
export function Welcome({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [onDone]);
  return (
    <button type="button" className={css.welcome} lang="en" onClick={onDone}>
      <NoodleBowl />
      This app is for baby Bún
      <span>❤️</span>
    </button>
  );
}
