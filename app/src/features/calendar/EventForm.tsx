import { type FormEvent, useState } from 'react';
import type { CalendarEvent, TimeOfDay } from '../../data/types';
import { useMessages } from '../../i18n';
import { calendar } from '../../i18n/calendar';
import { common } from '../../i18n/common';
import { Button, ErrorText, Field, Icon, Row } from '../../ui';
import css from './calendar.module.css';

const DEFAULT_TIME = '09:00';

interface Props {
  /** Event to edit; without one the form adds a new event. */
  event: CalendarEvent | undefined;
  error: string | null;
  /** Resolves to true once the event is saved. */
  onSave: (title: string, time: TimeOfDay) => Promise<boolean>;
  onDelete: (id: string) => void;
  onCancel: () => void;
}

/** Give it a new `key` for another day or event, so a draft never moves along. */
export function EventForm({ event, error, onSave, onDelete, onCancel }: Props) {
  const t = useMessages(calendar);
  const c = useMessages(common);
  const [title, setTitle] = useState(event?.title ?? '');
  const [time, setTime] = useState(event?.time ?? DEFAULT_TIME);

  const submit = async (submitEvent: FormEvent) => {
    submitEvent.preventDefault();
    if (await onSave(title.trim(), time)) {
      setTitle('');
      setTime(DEFAULT_TIME);
    }
  };

  return (
    <form className={css.form} noValidate autoComplete="off" onSubmit={submit}>
      {error && <ErrorText>{error}</ErrorText>}
      <Row>
        <Field
          label={t.name}
          hideLabel
          placeholder={event ? t.name : t.addPlaceholder}
          value={title}
          onChange={(change) => setTitle(change.target.value)}
        />
        <Field
          label={c.time}
          hideLabel
          type="time"
          className={css.time}
          value={time}
          onChange={(change) => setTime(change.target.value)}
        />
        {!event && (
          <Button primary type="submit" className={css.add} aria-label={t.add}><Icon name="add" /></Button>
        )}
      </Row>
      {event && (
        <Row>
          <Button onClick={() => onDelete(event.id)}>{c.delete}</Button>
          <Button onClick={onCancel}>{c.cancel}</Button>
          <Button primary type="submit">{c.save}</Button>
        </Row>
      )}
    </form>
  );
}
