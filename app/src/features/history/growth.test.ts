import { expect, it } from 'vitest';
import { growthForm, toMeasurement } from './growth';

const TODAY = '2027-04-10';
const save = (weight: string, length: string, day = '2027-04-01') => toMeasurement({ day, weight, length }, TODAY);

it('takes a comma or a point, and one value is enough', () => {
  expect(save('3,45', '52.5')).toEqual({ date: '2027-04-01', weight_g: 3450, length_mm: 525 });
  expect(save(' 4 ', '')).toEqual({ date: '2027-04-01', weight_g: 4000, length_mm: null });
  expect(save('', '50')).toMatchObject({ weight_g: null, length_mm: 500 });
});

it('rejects wrong values and days', () => {
  expect(save('', ' ')).toBe('needValue');
  for (const weight of ['3450', '0', '-3', '3,', 'abc', '3,4,5']) expect(save(weight, '')).toBe('badWeight');
  for (const length of ['525', '5', 'x']) expect(save('', length)).toBe('badLength');
  expect(save('3', '', '')).toBe('badDay');
  expect(save('3', '', '2027-04-11')).toBe('badDay');
});

it('opens a stored measurement so that saving changes nothing', () => {
  const content = { date: '2027-04-01', weight_g: 3455, length_mm: 525 };
  const stored = { ...content, id: 'x', updated_at: '', deleted_at: null, user_id: null };
  const number = (value: number) => String(value).replace('.', ',');
  expect(toMeasurement(growthForm(stored, TODAY, number), TODAY)).toEqual(content);
});
