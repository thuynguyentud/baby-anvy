import { useLogsTouching } from '../../data/logs';
import { addDays } from '../../data/time';
import type { DayKey } from '../../data/types';
import { useMessages } from '../../i18n';
import { common } from '../../i18n/common';
import { useFormat } from '../../i18n/format';
import { history } from '../../i18n/history';
import { Button, Card, Row, Sheet } from '../../ui';
import css from './history.module.css';
import { dayStats } from './stats';

interface Props {
  today: DayKey;
  /** The day shown behind the sheet. */
  selected: DayKey;
  now: number;
  onPick: (day: DayKey) => void;
  onClose: () => void;
}

/** Totals of the last seven days, newest first. */
export function WeekSheet({ today, selected, now, onPick, onClose }: Props) {
  const c = useMessages(common);
  const t = useMessages(history);
  const format = useFormat();
  const logs = useLogsTouching(addDays(today, -6), today);
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, -i));

  return (
    <Sheet title={t.week} onClose={onClose}>
      <Card className={css.weekCard}>
        <table className={css.week}>
          <thead>
            <tr>
              <th>{c.date}</th><th>{c.feed}</th><th>{c.bottle} ml</th><th>{c.sleep}</th><th>{c.wet}</th><th>{c.dirty}</th>
            </tr>
          </thead>
          <tbody>
            {days.map((day) => {
              const stats = logs && dayStats(logs, day, now);
              const cells = stats && !stats.empty
                ? [stats.feeds, stats.bottleMl, format.duration(stats.sleepMs), stats.wet, stats.dirty]
                : ['–', '–', '–', '–', '–'];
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
            })}
          </tbody>
        </table>
      </Card>
      <div className={css.actions}>
        <Row><Button onClick={onClose}>{c.done}</Button></Row>
      </div>
    </Sheet>
  );
}
