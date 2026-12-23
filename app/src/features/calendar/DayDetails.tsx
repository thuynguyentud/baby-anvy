import type { CalendarEvent, DayKey } from '../../data/types';
import { useMessages } from '../../i18n';
import { calendar } from '../../i18n/calendar';
import { useFormat } from '../../i18n/format';
import { Card, Muted } from '../../ui';
import css from './calendar.module.css';
import { googleCalendarUrl } from './googleCalendar';

interface Props {
  day: DayKey;
  /** Events of this day; undefined while loading. */
  events: CalendarEvent[] | undefined;
  onEdit: (id: string) => void;
}

export function DayDetails({ day, events, onEdit }: Props) {
  const t = useMessages(calendar);
  const format = useFormat();
  return (
    <Card className={css.details} aria-busy={!events}>
      <Muted>{format.day(day)}</Muted>
      {events?.length === 0 && <p>{t.noEvents}</p>}
      {events?.map((event) => (
        <div key={event.id} className={css.item}>
          <button type="button" onClick={() => onEdit(event.id)}>
            <time>{event.time}</time>
            <span>{event.title}</span>
          </button>
          <a
            href={googleCalendarUrl(event)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t.remind}: ${event.title}`}
          >
            {t.remind}
          </a>
        </div>
      ))}
    </Card>
  );
}
