import { useRef, useState } from 'react';
import { useActivities } from '../../data/activities';
import { addLog } from '../../data/logs';
import { dayKey } from '../../data/time';
import { useMessages } from '../../i18n';
import { activities as activityMessages } from '../../i18n/activities';
import { common } from '../../i18n/common';
import { useFormat } from '../../i18n/format';
import { tracking } from '../../i18n/tracking';
import { ActivityPicker, Button, ErrorText, Field, Row, Sheet, TextArea, TimeField, useToast } from '../../ui';
import { newOther, type OtherError, type OtherForm, toOther } from './other';

/** Records any other activity: one of the parents' own types, a note or both, with a time. */
export function OtherSheet({ onClose }: { onClose: () => void }) {
  const c = useMessages(common);
  const t = useMessages(tracking);
  const a = useMessages(activityMessages);
  const activities = useActivities();
  const format = useFormat();
  const toast = useToast();
  const [openedAt] = useState(Date.now);
  const [form, setForm] = useState(() => newOther(openedAt));
  const [error, setError] = useState<OtherError | 'notSaved' | null>(null);
  // A ref, because a second tap can arrive before the next render.
  const busy = useRef(false);

  const change = (part: Partial<OtherForm>) => {
    setForm((current) => ({ ...current, ...part }));
    setError(null);
  };

  const save = async () => {
    if (busy.current) return;
    const content = toOther(form, openedAt, Date.now());
    if (typeof content === 'string') return setError(content);
    busy.current = true;
    try {
      const { undo } = await addLog(content);
      toast.show({ message: `${c.saved}: ${activities?.find(({ id }) => id === form.activity)?.name ?? c.other}`, undo });
      onClose();
    } catch {
      setError('notSaved');
      busy.current = false;
    }
  };

  return (
    <Sheet title={c.other} onClose={onClose}>
      <ActivityPicker value={form.activity} onChange={(activity) => change({ activity })} />
      <TextArea
        label={form.activity === null ? c.note : a.noteOptional}
        maxLength={200}
        value={form.note}
        onChange={(event) => change({ note: event.target.value })}
      />
      <Field
        label={form.day ? `${c.date}: ${format.day(form.day)}` : c.date}
        type="date"
        max={dayKey(new Date())}
        value={form.day}
        onChange={(event) => change({ day: event.target.value })}
      />
      <TimeField label={c.time} value={form.time} onChange={(time) => change({ time })} />
      {error && <ErrorText>{error === 'notSaved' ? t.notSaved : c[error]}</ErrorText>}
      <Row>
        <Button onClick={onClose}>{c.cancel}</Button>
        <Button primary onClick={() => void save()}>{c.save}</Button>
      </Row>
    </Sheet>
  );
}
