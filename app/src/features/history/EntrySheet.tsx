import { useRef, useState } from 'react';
import { addLog, deleteLog, logsOnDay, updateLog } from '../../data/logs';
import { dayKey } from '../../data/time';
import type { DayKey, Log } from '../../data/types';
import { useMessages } from '../../i18n';
import { common } from '../../i18n/common';
import { useFormat } from '../../i18n/format';
import { history } from '../../i18n/history';
import { Button, Choice, ErrorText, Field, Muted, Row, Sheet, TextArea, useToast } from '../../ui';
import { type EntryError, type EntryForm, toContent } from './entry';
import css from './history.module.css';

interface Props {
  initial: EntryForm;
  /** The log being edited; null adds a new one. */
  log: Log | null;
  /** Called with the day of the log when it is new or was moved to another day. */
  onMoved: (day: DayKey) => void;
  onClose: () => void;
}

export function EntrySheet({ initial, log, onMoved, onClose }: Props) {
  const c = useMessages(common);
  const t = useMessages(history);
  const format = useFormat();
  const toast = useToast();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState<EntryError | 'failed' | null>(null);
  // A ref, because a second tap can arrive before the next render.
  const busy = useRef(false);

  const change = (part: Partial<EntryForm>) => {
    setForm((current) => ({ ...current, ...part }));
    setError(null);
  };

  /** `action` returns what is wrong, or null when it is done. */
  const run = async (action: () => Promise<EntryError | null>) => {
    if (busy.current) return;
    busy.current = true;
    try {
      const problem = await action();
      if (problem === null) return onClose();
      setError(problem);
    } catch {
      setError('failed');
    }
    busy.current = false;
  };

  const save = () => run(async () => {
    // It may have been stopped or changed since the sheet was opened.
    const current = log && ((await logsOnDay(initial.day)).find(({ id }) => id === log.id) ?? log);
    const content = toContent(form, Date.now(), current);
    if (typeof content === 'string') return content;
    const { undo } = await (log ? updateLog(log.id, content) : addLog(content));
    toast.show({ message: `${c.saved}: ${c[content.kind]}`, undo });
    if (!log || form.day !== initial.day) onMoved(form.day);
    return null;
  });

  const remove = (id: string) => run(async () => {
    const { undo } = await deleteLog(id);
    toast.show({ message: c.deleted, undo });
    return null;
  });

  const timed = form.kind === 'feed' || form.kind === 'sleep';
  const options = <T extends keyof typeof c>(...values: T[]) => values.map((value) => ({ value, label: c[value] }));

  return (
    <Sheet title={log ? t.edit : t.backfill} onClose={onClose}>
      {form.running
        ? <div>{c[form.kind]}: {t.running}</div>
        : (
          <Choice
            label={t.kind}
            options={options('feed', 'sleep', 'diaper', 'other')}
            value={form.kind}
            onChange={(kind) => change({ kind })}
          />
        )}
      {form.kind === 'feed' && (
        <Choice
          label={c.feedType}
          options={options('left', 'right', 'bottle')}
          value={form.feedDetail}
          onChange={(feedDetail) => change({ feedDetail })}
        />
      )}
      {form.kind === 'diaper' && (
        <Choice
          label={c.diaperType}
          options={options('wet', 'dirty', 'both')}
          value={form.diaperDetail}
          onChange={(diaperDetail) => change({ diaperDetail })}
        />
      )}
      {form.kind === 'other' && (
        <TextArea
          label={c.note}
          maxLength={200}
          value={form.note}
          onChange={(event) => change({ note: event.target.value })}
        />
      )}
      <Field
        label={form.day ? `${c.date}: ${format.day(form.day)}` : c.date}
        type="date"
        max={dayKey(new Date())}
        value={form.day}
        onChange={(event) => change({ day: event.target.value })}
      />
      <Row>
        <Field
          label={timed ? t.start : c.time}
          type="time"
          value={form.start}
          onChange={(event) => change({ start: event.target.value })}
        />
        {timed && (
          <Field label={t.end} type="time" value={form.end} onChange={(event) => change({ end: event.target.value })} />
        )}
      </Row>
      {form.running && <Muted>{t.runningHint}</Muted>}
      {form.kind === 'feed' && form.feedDetail === 'bottle' && (
        // Not type="number": it reports mistyped text as empty, which would be saved as no amount.
        <Field
          label={c.amount}
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          value={form.amount}
          onChange={(event) => change({ amount: event.target.value })}
        />
      )}
      {error && <ErrorText>{error === 'failed' ? c.errorTitle : { ...c, ...t }[error]}</ErrorText>}
      <div className={css.actions}>
        <Row>
          {log && <Button onClick={() => void remove(log.id)}>{c.delete}</Button>}
          <Button onClick={onClose}>{c.cancel}</Button>
          <Button primary onClick={() => void save()}>{c.save}</Button>
        </Row>
      </div>
    </Sheet>
  );
}
