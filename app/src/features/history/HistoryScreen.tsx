import { useState } from 'react';
import { useLastLog, useLogsOnDay } from '../../data/logs';
import { addDays, dayKey, timeOfDay } from '../../data/time';
import type { DayKey, Log } from '../../data/types';
import { useMessages } from '../../i18n';
import { common } from '../../i18n/common';
import { useFormat } from '../../i18n/format';
import { history } from '../../i18n/history';
import { Button, Card, Icon, IconButton, Muted, Row, Screen, useNow } from '../../ui';
import { type EntryForm, formFromLog, newForm } from './entry';
import { EntrySheet } from './EntrySheet';
import css from './history.module.css';

export function HistoryScreen() {
  const c = useMessages(common);
  const t = useMessages(history);
  const format = useFormat();
  const now = useNow(10_000);
  const today = dayKey(new Date(now));
  // Null follows today, also past midnight.
  const [pastDay, setPastDay] = useState<DayKey | null>(null);
  const day = pastDay !== null && pastDay < today ? pastDay : today;
  const lastFeed = useLastLog('feed');
  const feedDetail = lastFeed?.kind === 'feed' ? lastFeed.detail : 'left';
  const [sheet, setSheet] = useState<{ initial: EntryForm; log: Log | null } | null>(null);

  const move = (count: number) => {
    const next = addDays(day, count);
    setPastDay(next < today ? next : null);
  };

  return (
    <Screen
      title={day === today ? c.today : format.day(day)}
      subtitle={day === today ? format.day(day) : undefined}
      left={<IconButton icon="previous" label={t.previousDay} onClick={() => move(-1)} />}
      right={day === today ? undefined : <IconButton icon="next" label={t.nextDay} onClick={() => move(1)} />}
    >
      <Card className={css.list}>
        <LogList
          key={day}
          day={day}
          now={now}
          onOpen={(log) => setSheet({ initial: formFromLog(log, Date.now(), feedDetail), log })}
        />
      </Card>
      <Row>
        <Button primary onClick={() => setSheet({ initial: newForm(day, Date.now(), feedDetail), log: null })}>
          {t.backfill}
        </Button>
      </Row>
      {sheet && <EntrySheet {...sheet} onClose={() => setSheet(null)} />}
    </Screen>
  );
}

function LogList({ day, now, onOpen }: { day: DayKey; now: number; onOpen: (log: Log) => void }) {
  const t = useMessages(history);
  const logs = useLogsOnDay(day);
  if (!logs) return null;
  if (logs.length === 0) return <p className={css.empty}>{t.empty}</p>;
  return logs.map((log) => <LogRow key={log.id} log={log} now={now} onOpen={() => onOpen(log)} />);
}

function LogRow({ log, now, onOpen }: { log: Log; now: number; onOpen: () => void }) {
  const c = useMessages(common);
  const t = useMessages(history);
  const format = useFormat();
  const start = new Date(log.started_at);
  const end = log.ended_at === null ? null : new Date(log.ended_at);
  const running = log.kind !== 'diaper' && end === null;

  const title = [c[log.kind]];
  if (log.kind === 'feed') title.push(c[log.detail]);
  if (log.kind === 'diaper') title.push(c[log.detail].toLowerCase());
  const notes: string[] = [];
  if (running) notes.push(t.running);
  if (log.kind !== 'diaper') notes.push(format.duration((end?.getTime() ?? now) - start.getTime()));
  if (log.amount_ml !== null) notes.push(`${log.amount_ml} ml`);

  return (
    <button type="button" className={css.log} onClick={onOpen}>
      <Icon name={log.kind} />
      <span className={css.body}>
        {title.join(', ')}
        {notes.length > 0 && <Muted>{notes.join(', ')}</Muted>}
      </span>
      <time>{timeOfDay(start)}{end && ` – ${timeOfDay(end)}`}{running && ' –'}</time>
    </button>
  );
}
