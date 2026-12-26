import { useRef, useState } from 'react';
import { addActivity, hideActivity, renameActivity, useActivities } from '../data/activities';
import type { Activity } from '../data/types';
import { useMessages } from '../i18n';
import { activities as messages } from '../i18n/activities';
import { common } from '../i18n/common';
import { Button, ErrorText, Field, Row } from './controls';
import { Sheet } from './Sheet';
import { useToast } from './Toast';
import css from './ui.module.css';

/** Chooses one of the parents' own activities, or none. New ones are added, renamed and hidden here too. */
export function ActivityPicker({ value, onChange }: { value: string | null; onChange: (id: string | null) => void }) {
  const t = useMessages(messages);
  const activities = useActivities();
  const [sheet, setSheet] = useState<{ activity: Activity | null } | null>(null);
  const selected = activities?.find(({ id }) => id === value);

  return (
    <div role="group" aria-label={t.activity}>
      <div className={css.muted}>{t.activity}</div>
      <div className={css.chips}>
        {activities?.filter((activity) => activity.deleted_at === null || activity.id === value).map(({ id, name }) => (
          <Button key={id} primary={id === value} aria-pressed={id === value} onClick={() => onChange(id === value ? null : id)}>
            {name}
          </Button>
        ))}
        <Button className={css.chipAction} onClick={() => setSheet({ activity: null })}>{t.add}</Button>
        {selected && selected.deleted_at === null && (
          <Button className={css.chipAction} onClick={() => setSheet({ activity: selected })}>{t.edit}</Button>
        )}
      </div>
      {sheet && <ActivitySheet activity={sheet.activity} onPick={onChange} onClose={() => setSheet(null)} />}
    </div>
  );
}

function ActivitySheet(
  { activity, onPick, onClose }:
    { activity: Activity | null; onPick: (id: string | null) => void; onClose: () => void },
) {
  const c = useMessages(common);
  const t = useMessages(messages);
  const toast = useToast();
  const [name, setName] = useState(activity?.name ?? '');
  const [error, setError] = useState<'needName' | 'nameTaken' | 'notSaved' | null>(null);
  // A ref, because a second tap can arrive before the next render.
  const busy = useRef(false);

  /** `action` returns what is wrong, or null when it is done. */
  const run = async (action: () => Promise<'needName' | 'nameTaken' | null>) => {
    if (busy.current) return;
    busy.current = true;
    try {
      const problem = await action();
      if (problem === null) return onClose();
      setError(problem);
    } catch {
      setError('notSaved');
    }
    busy.current = false;
  };

  const save = () => run(async () => {
    const text = name.trim();
    if (text === '') return 'needName';
    if (!activity) onPick(await addActivity(text));
    else if (!(await renameActivity(activity.id, text))) return 'nameTaken';
    return null;
  });

  const hide = (id: string) => run(async () => {
    const { undo } = await hideActivity(id);
    toast.show({ message: t.hidden, undo });
    onPick(null);
    return null;
  });

  return (
    <Sheet title={activity ? t.edit : t.newActivity} onClose={onClose}>
      <Field
        label={t.name}
        maxLength={30}
        autoComplete="off"
        value={name}
        onChange={(event) => { setName(event.target.value); setError(null); }}
        onKeyDown={(event) => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) void save(); }}
      />
      {activity && <div className={css.muted}>{t.hideHint}</div>}
      {error && <ErrorText>{t[error]}</ErrorText>}
      <Row>
        {activity && <Button onClick={() => void hide(activity.id)}>{t.hide}</Button>}
        <Button onClick={onClose}>{c.cancel}</Button>
        <Button primary onClick={() => void save()}>{c.save}</Button>
      </Row>
    </Sheet>
  );
}
