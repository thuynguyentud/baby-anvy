import { useState } from 'react';
import { useActivities } from '../../data/activities';
import { isRunning, useLastLog, useLogsTouching } from '../../data/logs';
import { addDays, dayKey, timeOfDay } from '../../data/time';
import type { DayKey, Log } from '../../data/types';
import { useMessages } from '../../i18n';
import { common } from '../../i18n/common';
import { useFormat } from '../../i18n/format';
import { history } from '../../i18n/history';
import { Button, Card, Icon, IconButton, Muted, Row, Screen, useNow } from '../../ui';
import { type EntryForm, formFromLog, newForm } from './entry';
import { EntrySheet } from './EntrySheet';
import { GrowthSheet } from './GrowthSheet';
import css from './history.module.css';
import { dayStats, msOnDay } from './stats';
import { SummarySheet } from './SummarySheet';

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

  const [open, setOpen] = useState<'summary' | 'growth' | null>(null);
  const logs = useLogsTouching(day, day);

  const goTo = (next: DayKey) => setPastDay(next < today ? next : null);
  const move = (count: number) => goTo(addDays(day, count));

  return (
    <Screen
      title={day === today ? c.today : format.day(day)}
      subtitle={day === today ? format.day(day) : undefined}
      dayPicker={{ label: t.pickDay, value: day, max: today, onChange: goTo }}
      left={<IconButton icon="previous" label={t.previousDay} onClick={() => move(-1)} />}
      right={day === today ? undefined : <IconButton icon="next" label={t.nextDay} onClick={() => move(1)} />}
    >
      <DayTotal logs={logs ?? []} day={day} now={now} />
      <Card className={css.list}>
        <LogList
          key={day}
          logs={logs}
          day={day}
          now={now}
          onOpen={(log) => setSheet({ initial: formFromLog(log, Date.now(), feedDetail), log })}
        />
      </Card>
      <Row>
        <Button onClick={() => setOpen('summary')}>{t.summary}</Button>
        <Button onClick={() => setOpen('growth')}>{t.growth}</Button>
        <Button primary onClick={() => setSheet({ initial: newForm(day, Date.now(), feedDetail), log: null })}>
          {t.backfill}
        </Button>
      </Row>
      {sheet && <EntrySheet {...sheet} onMoved={goTo} onClose={() => setSheet(null)} />}
      {open === 'growth' && <GrowthSheet today={today} onClose={() => setOpen(null)} />}
      {open === 'summary' && (
        <SummarySheet
          today={today}
          selected={day}
          now={now}
          onPick={(picked) => { goTo(picked); setOpen(null); }}
          onClose={() => setOpen(null)}
        />
      )}
    </Screen>
  );
}

function DayTotal({ logs, day, now }: { logs: Log[]; day: DayKey; now: number }) {
  const c = useMessages(common);
  const t = useMessages(history);
  const format = useFormat();
  const stats = dayStats(logs, day, now);
  return (
    <Card className={css.total}>
      <Muted>{t.dayTotal}</Muted>
      <div>
        <Muted>{c.feed}</Muted>
        <strong>{stats.feeds}</strong>
        <Muted>{c.bottle} {stats.bottleMl} ml</Muted>
      </div>
      <div>
        <Muted>{c.sleep}</Muted>
        <strong>{format.duration(stats.sleepMs)}</strong>
      </div>
      <div>
        <Muted>{c.diaper}</Muted>
        <strong>{stats.diapers}</strong>
        <Muted>{c.wet} {stats.wet}, {c.dirty.toLowerCase()} {stats.dirty}</Muted>
      </div>
    </Card>
  );
}

function LogList(
  { logs, day, now, onOpen }: { logs: Log[] | undefined; day: DayKey; now: number; onOpen: (log: Log) => void },
) {
  const t = useMessages(history);
  const activities = useActivities();
  if (!logs || !activities) return null;
  if (logs.length === 0) return <p className={css.empty}>{t.empty}</p>;
  const names = new Map(activities.map(({ id, name }) => [id, name]));
  return logs.map((log) => (
    <LogRow
      key={log.id}
      log={log}
      activity={log.kind === 'other' && log.activity_id ? names.get(log.activity_id) : undefined}
      day={day}
      now={now}
      onOpen={() => onOpen(log)}
    />
  ));
}

function LogRow(
  { log, activity, day, now, onOpen }:
    { log: Log; activity: string | undefined; day: DayKey; now: number; onOpen: () => void },
) {
  const c = useMessages(common);
  const t = useMessages(history);
  const format = useFormat();
  const start = new Date(log.started_at);
  const end = log.ended_at === null ? null : new Date(log.ended_at);
  const running = isRunning(log);

  const title = [activity ?? c[log.kind]];
  if (log.kind === 'feed') title.push(c[log.detail]);
  if (log.kind === 'diaper') title.push(c[log.detail].toLowerCase());
  const notes: string[] = [];
  if (running) notes.push(t.running);
  if (log.kind === 'feed' || log.kind === 'sleep') {
    const total = (end?.getTime() ?? now) - start.getTime();
    notes.push(format.duration(total));
    const part = msOnDay(log, day, now);
    if (log.kind === 'sleep' && part < total) notes.push(`${format.duration(part)} ${t.thisDay}`);
  }
  if (log.kind === 'other' && log.note) notes.push(log.note);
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
