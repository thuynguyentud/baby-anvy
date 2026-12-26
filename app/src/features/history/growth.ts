import type { DayKey, Measurement, MeasurementContent } from '../../data/types';

/** What the measurement form holds while it is open. */
export interface GrowthForm {
  day: DayKey;
  /** In kg, with a comma or a point. */
  weight: string;
  /** In cm, with a comma or a point. */
  length: string;
}

export type GrowthError = 'badDay' | 'needValue' | 'badWeight' | 'badLength';

/** `number` writes the values the way the chosen language does. */
export function growthForm(
  measurement: Measurement | null, today: DayKey, number: (value: number, decimals: number) => string,
): GrowthForm {
  if (!measurement) return { day: today, weight: '', length: '' };
  const { date, weight_g, length_mm } = measurement;
  return {
    day: date,
    weight: weight_g === null ? '' : number(weight_g / 1000, 3),
    length: length_mm === null ? '' : number(length_mm / 10, 1),
  };
}

/** The limits catch a weight typed in grams and a length typed in millimetres. */
export function toMeasurement(form: GrowthForm, today: DayKey): MeasurementContent | GrowthError {
  if (!form.day || form.day > today) return 'badDay';
  const weight_g = scaled(form.weight, 1000, 300, 30_000);
  if (weight_g === 'bad') return 'badWeight';
  const length_mm = scaled(form.length, 10, 200, 1300);
  if (length_mm === 'bad') return 'badLength';
  if (weight_g === null && length_mm === null) return 'needValue';
  return { date: form.day, weight_g, length_mm };
}

/** Whole small units, null for an empty field. */
function scaled(text: string, factor: number, min: number, max: number): number | null | 'bad' {
  const trimmed = text.trim();
  if (trimmed === '') return null;
  if (!/^\d+([.,]\d+)?$/.test(trimmed)) return 'bad';
  const value = Math.round(Number(trimmed.replace(',', '.')) * factor);
  return value >= min && value <= max ? value : 'bad';
}
