import { useState } from 'react';
import { useLogsTouching } from '../../data/logs';
import { addDays } from '../../data/time';
import type { DayKey } from '../../data/types';
import { useMessages } from '../../i18n';
import { common } from '../../i18n/common';
import { useFormat } from '../../i18n/format';
import { history } from '../../i18n/history';
import { Button, Card, Choice, Muted, Row, Sheet } from '../../ui';
import css from './history.module.css';
import { dayStats, mondayOf, weekStats } from './stats';

interface Props {
  today: DayKey;
  /** The day shown behind the sheet. */
  selected: DayKey;
  now: number;
  onPick: (day: DayKey) => void;
  onClose: () => void;
}

const WEEKS = 8;
const NOTHING = ['–', '–', '–', '–', '–'];

/** Totals of the last seven days, or averages of the last eight weeks. */
export function SummarySheet(props: Props) {
  const c = useMessages(common);
  const t = useMessages(history);
  const [view, setView] = useState<'byDay' | 'byWeek'>('byDay');
  return (
    <Sheet title={t.summary} onClose={props.onClose}>
      <Choice
        label={t.view}
        options={[{ value: 'byDay', label: t.byDay }, { value: 'byWeek', label: t.byWeek }]}
        value={view}
        onChange={setView}
      />
      <Muted>{view === 'byDay' ? t.lastDays : t.weekHint}</Muted>
      <Card className={css.weekCard}>
        <table className={css.week}>
          <thead>
            <tr>
              <th>{c.date}</th><th>{c.feed}</th><th>{c.bottle} ml</th><th>{c.sleep}</th><th>{c.wet}</th><th>{c.dirty}</th>
            </tr>
          </thead>
          <tbody>{view === 'byDay' ? <DayRows {...props} /> : <WeekRows {...props} />}</tbody>
        </table>
      </Card>
      <div className={css.actions}>
        <Row><Button onClick={props.onClose}>{c.done}</Button></Row>
      </div>
    </Sheet>
  );
}

function DayRows({ today, selected, now, onPick }: Props) {
  const c = useMessages(common);
  const format = useFormat();
  const logs = useLogsTouching(addDays(today, -6), today);
  return Array.from({ length: 7 }, (_, i) => addDays(today, -i)).map((day) => {
    const stats = logs && dayStats(logs, day, now);
    const cells = stats && !stats.empty
      ? [stats.feeds, stats.bottleMl, format.duration(stats.sleepMs), stats.wet, stats.dirty]
      : NOTHING;
    return (
      <tr key={day} className={day === selected ? css.selected : undefined}>
        <td>
          <button type="button" aria-label={format.day(day)} onClick={() => onPick(day)}>
            {day === today ? c.today : format.shortDay(day)}
          </button>
        </td>
        {cells.map((cell, i) => <td key={i} onClick={() => onPick(day)}>{cell}</td>)}
      </tr>
    );
  });
}

function WeekRows({ today, now }: Props) {
  const t = useMessages(history);
  const format = useFormat();
  const thisMonday = mondayOf(today);
  const logs = useLogsTouching(addDays(thisMonday, -7 * (WEEKS - 1)), today);
  return Array.from({ length: WEEKS }, (_, i) => addDays(thisMonday, -7 * i)).map((monday) => {
    const stats = logs && weekStats(logs, monday, today, now);
    const cells = stats && stats.days > 0
      ? [
        format.number(stats.feeds, 1), format.number(stats.bottleMl, 0), format.duration(stats.sleepMs),
        format.number(stats.wet, 1), format.number(stats.dirty, 1),
      ]
      : NOTHING;
    return (
      <tr key={monday}>
        <td className={css.weekStart}>
          {t.from} {format.dayMonth(monday)}
          <Muted>{stats?.days ?? 0}/7 {t.days}</Muted>
        </td>
        {cells.map((cell, i) => <td key={i}>{cell}</td>)}
      </tr>
    );
  });
}
