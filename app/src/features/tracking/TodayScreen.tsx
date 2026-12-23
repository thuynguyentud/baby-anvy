import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useEventsOnDay } from '../../data/events';
import { addLog, runningLog, setAmount, startLog, stopLog, updateLog } from '../../data/logs';
import { dayKey } from '../../data/time';
import type { DiaperDetail, FeedDetail } from '../../data/types';
import { useLive } from '../../data/useLive';
import { useMessages } from '../../i18n';
import { common } from '../../i18n/common';
import { useFormat } from '../../i18n/format';
import { tracking } from '../../i18n/tracking';
import { Button, Card, Choice, Icon, IconButton, Muted, RecordButton, Row, Screen, useNow, useToast } from '../../ui';
import { OtherSheet } from './OtherSheet';
import css from './today.module.css';
import { feedChoice, loadTodayLogs, type MainKind, msSince, type TodayLogs } from './todayLogs';

const KINDS = ['feed', 'sleep', 'diaper'] as const;
const AMOUNTS = ['60', '90', '120'] as const;
/** Just above the record buttons and the row of choices. */
const TOAST_BOTTOM = 264;

export function TodayScreen() {
  const c = useMessages(common);
  const format = useFormat();
  const navigate = useNavigate();
  const now = useNow(1000);
  const logs = useLive(loadTodayLogs, []);
  const today = dayKey(new Date(now));

  return (
    <Screen
      title={c.today}
      subtitle={format.day(today)}
      logo
      right={<IconButton icon="settings" label={c.settings} onClick={() => void navigate('/settings')} />}
      toastBottom={TOAST_BOTTOM}
    >
      {logs && (
        <>
          <SinceLast logs={logs} now={now} />
          <Appointments day={today} />
          <Actions logs={logs} now={now} />
        </>
      )}
    </Screen>
  );
}

function SinceLast({ logs, now }: { logs: TodayLogs; now: number }) {
  const c = useMessages(common);
  const t = useMessages(tracking);
  const format = useFormat();
  const text = (kind: MainKind) => {
    if (kind !== 'diaper' && logs.running[kind]) return t.running;
    const last = logs.last[kind];
    return last ? format.duration(msSince(last, now)) : t.none;
  };
  return (
    <Card className={css.last}>
      <Muted>{t.sinceLast}</Muted>
      {KINDS.map((kind) => (
        <div key={kind}>
          <Muted>{c[kind]}</Muted>
          <strong>{text(kind)}</strong>
        </div>
      ))}
    </Card>
  );
}

function Appointments({ day }: { day: string }) {
  const t = useMessages(tracking);
  const events = useEventsOnDay(day);
  return (
    <Card className={css.appointments}>
      <Muted>{t.appointments}</Muted>
      {events?.map((event) => (
        <div key={event.id} className={css.appointment}>
          <time>{event.time}</time>
          <span>{event.title}</span>
        </div>
      ))}
      {events?.length === 0 && t.noAppointments}
    </Card>
  );
}

function Actions({ logs, now }: { logs: TodayLogs; now: number }) {
  const c = useMessages(common);
  const t = useMessages(tracking);
  const format = useFormat();
  const { show } = useToast();
  const [picked, setPicked] = useState<FeedDetail | null>(null);
  const [nappyOpen, setNappyOpen] = useState(false);
  const [otherOpen, setOtherOpen] = useState(false);
  /** The bottle feed that is still waiting for an amount. */
  const [amountFor, setAmountFor] = useState<string | null>(null);
  const queue = useRef(Promise.resolve());
  const choice = feedChoice(logs, picked);

  /** One save at a time, so a quick second tap sees the result of the first. */
  const save = (action: () => Promise<void>) => {
    queue.current = queue.current.then(action).catch(() => show({ message: t.notSaved }));
  };

  const chooseFeed = (detail: FeedDetail) => {
    setPicked(detail);
    save(async () => {
      const feed = await runningLog('feed');
      if (feed?.kind !== 'feed' || feed.detail === detail) return;
      const { undo } = await updateLog(feed.id, { ...feed, detail });
      show({ message: `${t.changed}: ${c[detail]}`, undo });
    });
  };

  const start = (kind: 'feed' | 'sleep') =>
    save(async () => {
      const saved = await startLog(kind === 'feed' ? { kind, detail: choice } : { kind });
      if (!saved) return;
      if (kind === 'feed') setAmountFor(null);
      show({ message: `${t.started}: ${c[kind]}`, undo: saved.undo });
    });

  const stop = (kind: 'feed' | 'sleep', id: string) =>
    save(async () => {
      // Read again: the side may have changed since the screen was drawn.
      const log = await runningLog(kind);
      if (log?.id !== id) return;
      const saved = await stopLog(log);
      if (kind === 'feed') {
        setPicked(null);
        setAmountFor(log.detail === 'bottle' ? id : null);
      }
      const undo = async () => {
        await saved.undo();
        if (kind === 'feed') setAmountFor(null);
      };
      show({ message: `${c.saved}: ${c[kind]}`, undo });
    });

  const toggle = (kind: 'feed' | 'sleep') => {
    setNappyOpen(false);
    const running = logs.running[kind];
    if (running) stop(kind, running.id);
    else start(kind);
  };

  const recordNappy = (detail: DiaperDetail) => {
    setNappyOpen(false);
    const started_at = new Date().toISOString();
    save(async () => {
      const { undo } = await addLog({ kind: 'diaper', detail, started_at, ended_at: null, amount_ml: null });
      show({ message: `${c.saved}: ${c.diaper}, ${c[detail].toLowerCase()}`, undo });
    });
  };

  const recordAmount = (feedId: string, amount: (typeof AMOUNTS)[number] | 'skip') => {
    setAmountFor(null);
    if (amount === 'skip') return;
    save(async () => {
      const { undo } = await setAmount(feedId, Number(amount));
      show({ message: `${c.saved}: ${amount} ml`, undo });
    });
  };

  const options = <T extends FeedDetail | DiaperDetail>(values: readonly T[]) =>
    values.map((value) => ({ value, label: c[value] }));

  let question = (
    <Choice label={c.feedType} options={options(['left', 'right', 'bottle'])} value={choice} onChange={chooseFeed} />
  );
  if (nappyOpen) {
    question = (
      <Choice label={c.diaperType} options={options(['wet', 'dirty', 'both'])} value={null} onChange={recordNappy} />
    );
  } else if (amountFor) {
    question = (
      <Choice
        label={c.amount}
        options={[...AMOUNTS.map((value) => ({ value, label: value })), { value: 'skip', label: t.skip }]}
        value={null}
        onChange={(amount) => recordAmount(amountFor, amount)}
      />
    );
  }

  const timedButton = (kind: 'feed' | 'sleep') => {
    const running = logs.running[kind];
    return (
      <RecordButton
        icon={kind}
        label={running ? t.stop : c[kind]}
        aria-label={running ? `${t.stop}: ${c[kind]}` : undefined}
        note={running ? format.timer(now - Date.parse(running.started_at)) : undefined}
        active={running !== null}
        onClick={() => toggle(kind)}
      />
    );
  };

  return (
    <div className={css.actions}>
      {question}
      <Row>
        {timedButton('feed')}
        {timedButton('sleep')}
        <RecordButton
          icon="diaper"
          label={c.diaper}
          aria-expanded={nappyOpen}
          onClick={() => setNappyOpen(!nappyOpen)}
        />
      </Row>
      <Button className={css.other} onClick={() => { setNappyOpen(false); setOtherOpen(true); }}>
        <Icon name="other" />{c.other}
      </Button>
      {otherOpen && <OtherSheet onClose={() => setOtherOpen(false)} />}
    </div>
  );
}
