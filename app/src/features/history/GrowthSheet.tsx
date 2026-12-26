import { useRef, useState } from 'react';
import { addMeasurement, deleteMeasurement, updateMeasurement, useMeasurements } from '../../data/measurements';
import type { DayKey, Measurement } from '../../data/types';
import { useMessages } from '../../i18n';
import { common } from '../../i18n/common';
import { useFormat } from '../../i18n/format';
import { history } from '../../i18n/history';
import { Button, Card, ErrorText, Field, Row, Sheet, useToast } from '../../ui';
import { type GrowthError, type GrowthForm, growthForm, toMeasurement } from './growth';
import css from './history.module.css';

/** All measurements, newest first. Tapping one opens it for editing. */
export function GrowthSheet({ today, onClose }: { today: DayKey; onClose: () => void }) {
  const c = useMessages(common);
  const t = useMessages(history);
  const format = useFormat();
  const measurements = useMeasurements();
  const [form, setForm] = useState<{ measurement: Measurement | null } | null>(null);

  if (form) return <MeasurementSheet key="form" {...form} today={today} onClose={() => setForm(null)} />;
  return (
    <Sheet key="list" title={t.growthTitle} onClose={onClose}>
      <Card className={css.growth}>
        {measurements?.length === 0 && <p className={css.empty}>{t.noGrowth}</p>}
        {measurements?.map((measurement) => (
          <button key={measurement.id} type="button" className={css.log} onClick={() => setForm({ measurement })}>
            <time>{format.date(measurement.date)}</time>
            <span>{measurement.weight_g === null ? '–' : `${format.number(measurement.weight_g / 1000, 3)} kg`}</span>
            <span>{measurement.length_mm === null ? '–' : `${format.number(measurement.length_mm / 10, 1)} cm`}</span>
          </button>
        ))}
      </Card>
      <div className={css.actions}>
        <Row>
          <Button onClick={onClose}>{c.done}</Button>
          <Button primary onClick={() => setForm({ measurement: null })}>{t.add}</Button>
        </Row>
      </div>
    </Sheet>
  );
}

function MeasurementSheet(
  { measurement, today, onClose }: { measurement: Measurement | null; today: DayKey; onClose: () => void },
) {
  const c = useMessages(common);
  const t = useMessages(history);
  const format = useFormat();
  const toast = useToast();
  const [form, setForm] = useState(() => growthForm(measurement, today, format.number));
  const [error, setError] = useState<GrowthError | 'failed' | null>(null);
  // A ref, because a second tap can arrive before the next render.
  const busy = useRef(false);

  const change = (part: Partial<GrowthForm>) => {
    setForm((current) => ({ ...current, ...part }));
    setError(null);
  };

  /** `action` returns what is wrong, or null when it is done. */
  const run = async (action: () => Promise<GrowthError | null>) => {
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
    const content = toMeasurement(form, today);
    if (typeof content === 'string') return content;
    const { undo } = await (measurement ? updateMeasurement(measurement.id, content) : addMeasurement(content));
    toast.show({ message: `${c.saved}: ${t.growth}`, undo });
    return null;
  });

  const remove = (id: string) => run(async () => {
    const { undo } = await deleteMeasurement(id);
    toast.show({ message: c.deleted, undo });
    return null;
  });

  return (
    <Sheet title={t.growthTitle} onClose={onClose}>
      <Field
        label={form.day ? `${c.date}: ${format.day(form.day)}` : c.date}
        type="date"
        max={today}
        value={form.day}
        onChange={(event) => change({ day: event.target.value })}
      />
      <Row>
        <Field
          label={t.weight}
          inputMode="decimal"
          autoComplete="off"
          maxLength={6}
          value={form.weight}
          onChange={(event) => change({ weight: event.target.value })}
        />
        <Field
          label={t.length}
          inputMode="decimal"
          autoComplete="off"
          maxLength={5}
          value={form.length}
          onChange={(event) => change({ length: event.target.value })}
        />
      </Row>
      {error && <ErrorText>{error === 'failed' ? c.errorTitle : t[error]}</ErrorText>}
      <div className={css.actions}>
        <Row>
          {measurement && <Button onClick={() => void remove(measurement.id)}>{c.delete}</Button>}
          <Button onClick={onClose}>{c.cancel}</Button>
          <Button primary onClick={() => void save()}>{c.save}</Button>
        </Row>
      </div>
    </Sheet>
  );
}
