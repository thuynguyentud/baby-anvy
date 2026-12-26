import type { ComponentProps, ReactNode } from 'react';
import { typedTime } from '../data/time';
import type { TimeOfDay } from '../data/types';
import { Icon, type IconName } from './Icon';
import css from './ui.module.css';

const join = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

export function Button({ primary, className, ...rest }: ComponentProps<'button'> & { primary?: boolean }) {
  return <button type="button" {...rest} className={join(css.button, primary && css.primary, className)} />;
}

export function IconButton({ icon, label, ...rest }: { icon: IconName; label: string } & ComponentProps<'button'>) {
  return (
    <button type="button" {...rest} className={join(css.iconButton, rest.className)} aria-label={label}>
      <Icon name={icon} />
    </button>
  );
}

/** Large one-hand button with icon and text. `note` is a small second line, e.g. a timer. */
export function RecordButton(
  { icon, label, note, active, ...rest }:
    { icon: IconName; label: string; note?: string; active?: boolean } & ComponentProps<'button'>,
) {
  return (
    <button type="button" {...rest} className={join(css.record, active && css.primary, rest.className)}>
      <Icon name={icon} size={28} />
      {label}
      {note !== undefined && <small>{note}</small>}
    </button>
  );
}

/** One row of buttons where one can be selected. Pass null when nothing is selected. */
export function Choice<T extends string>(
  { label, options, value, onChange }:
    { label: string; options: readonly { value: T; label: string }[]; value: T | null; onChange: (value: T) => void },
) {
  return (
    <div role="group" aria-label={label}>
      <div className={css.muted}>{label}</div>
      <div className={css.row}>
        {options.map((option) => (
          <Button
            key={option.value}
            primary={option.value === value}
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

/** Text, time or number input. Without a visible label, `label` is read out by screen readers. */
export function Field({ label, hideLabel, className, ...rest }:
  { label: string; hideLabel?: boolean } & ComponentProps<'input'>) {
  return (
    <label className={join(css.field, className)}>
      {!hideLabel && <span className={css.muted}>{label}</span>}
      <input {...rest} className={css.input} aria-label={hideLabel ? label : undefined} />
    </label>
  );
}

/** Time typed on the number keyboard. While it is incomplete, `onChange` gets the text as it is. */
export function TimeField({ value, onChange, ...rest }:
  { label: string; hideLabel?: boolean; className?: string; value: string; onChange: (time: TimeOfDay) => void }) {
  return (
    <Field
      {...rest}
      inputMode="numeric"
      autoComplete="off"
      maxLength={5}
      placeholder="--:--"
      value={value}
      // Typing replaces the suggested time.
      onFocus={(event) => event.target.select()}
      onChange={(event) => onChange(typedTime(event.target.value))}
    />
  );
}

/** Text of up to a few lines. */
export function TextArea({ label, ...rest }: { label: string } & ComponentProps<'textarea'>) {
  return (
    <label className={css.field}>
      <span className={css.muted}>{label}</span>
      <textarea {...rest} className={join(css.input, css.textarea)} />
    </label>
  );
}

export const Row = ({ children }: { children: ReactNode }) => <div className={css.row}>{children}</div>;
export const Muted = ({ children }: { children: ReactNode }) => <div className={css.muted}>{children}</div>;
export const Card = ({ className, ...rest }: ComponentProps<'div'>) => (
  <div {...rest} className={join(css.card, className)} />
);
export const ErrorText = ({ children }: { children: ReactNode }) => (
  <div className={css.error} role="alert">{children}</div>
);
