import type { CalendarEvent, DayKey } from '../../data/types';
import { useFormat } from '../../i18n/format';
import css from './calendar.module.css';
import { monthGrid, monthOf } from './month';

interface Props {
  /** Undefined while loading. */
  events: CalendarEvent[] | undefined;
  today: DayKey;
  selected: DayKey;
  onSelect: (day: DayKey) => void;
}

/** The month of the selected day. */
export function MonthGrid({ events = [], today, selected, onSelect }: Props) {
  const format = useFormat();
  const { year, month } = monthOf(selected);
  return (
    <div className={css.grid}>
      {format.weekdays().map((name) => <div key={name} className={css.weekday}>{name}</div>)}
      {monthGrid(year, month).map((day, index) => {
        if (!day) return <span key={index} />;
        const titles = events.filter((event) => event.date === day).map((event) => event.title);
        return (
          <button
            key={index}
            type="button"
            className={css.day}
            aria-label={[format.day(day), ...titles].join(', ')}
            aria-current={day === today ? 'date' : undefined}
            aria-pressed={day === selected}
            onClick={() => onSelect(day)}
          >
            <span className={css.number}>{Number(day.slice(8))}</span>
            {titles.length > 0 && <span className={css.event}>{titles[0]}</span>}
            {titles.length > 1 && <span className={css.more}>+{titles.length - 1}</span>}
          </button>
        );
      })}
    </div>
  );
}
