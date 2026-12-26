import { useRef, useState } from 'react';
import { addEvent, deleteEvent, updateEvent, useEventsInMonth } from '../../data/events';
import type { Saved } from '../../data/store';
import { dayKey, isTimeOfDay } from '../../data/time';
import type { DayKey, TimeOfDay } from '../../data/types';
import { useMessages } from '../../i18n';
import { calendar } from '../../i18n/calendar';
import { common } from '../../i18n/common';
import { useFormat } from '../../i18n/format';
import { IconButton, Screen, useNow, useToast } from '../../ui';
import css from './calendar.module.css';
import { DayDetails } from './DayDetails';
import { EventForm } from './EventForm';
import { MonthGrid } from './MonthGrid';
import { firstOfMonth, monthOf } from './month';

const DOUBLE_TAP_MS = 400;
// Heights that keep the toast above the form: the add row, and what each extra line adds.
const TOAST_BOTTOM = 68;
const BUTTON_LINE = 56;
const ERROR_LINE = 28;

export function CalendarScreen() {
  const t = useMessages(calendar);
  const c = useMessages(common);
  const format = useFormat();
  const toast = useToast();
  const today = dayKey(new Date(useNow(60_000)));

  // The month on screen is always the month of the selected day.
  const [selected, setSelected] = useState(today);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<'needName' | 'needTime' | 'saveFailed' | null>(null);
  const busy = useRef(false);

  const { year, month } = monthOf(selected);
  const events = useEventsInMonth(year, month);
  const dayEvents = events?.filter((event) => event.date === selected);
  // Looked up again each time: undo can remove the event while it is being edited.
  const editing = dayEvents?.find((event) => event.id === editingId);

  const edit = (id: string | null) => {
    setEditingId(id);
    setError(null);
  };
  const select = (day: DayKey) => {
    setSelected(day);
    edit(null);
  };

  const write = async (action: () => Promise<Saved>, message: string): Promise<boolean> => {
    busy.current = true;
    try {
      const { id, undo } = await action();
      toast.show({ message, undo });
      setError(null);
      setEditingId((current) => (current === id ? null : current));
      return true;
    } catch {
      setError('saveFailed');
      return false;
    } finally {
      // Stay busy a little longer: the second tap of a double tap lands on the emptied add row.
      setTimeout(() => { busy.current = false; }, DOUBLE_TAP_MS);
    }
  };

  const save = async (title: string, time: TimeOfDay): Promise<boolean> => {
    if (busy.current) return false;
    if (!title || !isTimeOfDay(time)) {
      setError(title ? 'needTime' : 'needName');
      return false;
    }
    const content = { title, date: selected, time };
    return write(
      () => (editing ? updateEvent(editing.id, content) : addEvent(content)),
      `${c.saved}: ${shorten(title)}`,
    );
  };

  const remove = (id: string) => {
    if (!busy.current) void write(() => deleteEvent(id), c.deleted);
  };

  return (
    <Screen
      title={format.month(year, month)}
      left={<IconButton icon="previous" label={t.previousMonth} onClick={() => select(firstOfMonth(selected, -1))} />}
      right={<IconButton icon="next" label={t.nextMonth} onClick={() => select(firstOfMonth(selected, 1))} />}
      toastBottom={TOAST_BOTTOM + (editing ? BUTTON_LINE : 0) + (error ? ERROR_LINE : 0)}
    >
      <div className={css.content}>
        <MonthGrid events={events} today={today} selected={selected} onSelect={select} />
        <DayDetails key={`details ${selected}`} day={selected} events={dayEvents} onEdit={edit} />
        <EventForm
          key={`form ${editing?.id ?? selected}`}
          event={editing}
          error={error && t[error]}
          onSave={save}
          onDelete={remove}
          onCancel={() => edit(null)}
        />
      </div>
    </Screen>
  );
}

/** Keeps the toast on one line. */
function shorten(title: string): string {
  const characters = Array.from(title);
  return characters.length > 18 ? `${characters.slice(0, 17).join('')}…` : title;
}
