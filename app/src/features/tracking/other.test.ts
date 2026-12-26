import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { newOther, type OtherForm, toOther } from './other';

beforeAll(() => void vi.stubEnv('TZ', 'Europe/Berlin'));
afterAll(() => void vi.unstubAllEnvs());

const NOW = Date.parse('2027-12-01T12:00:30Z');
const save = (rest: Partial<OtherForm>, now = NOW) => toOther({ ...newOther(now), note: 'Bath', ...rest }, now, now);

it('is filled with the current time and saves it exactly', () => {
  expect(newOther(NOW)).toEqual({ note: '', activity: null, day: '2027-12-01', time: '13:00' });
  expect(save({ note: ' Bath ' })).toEqual({
    kind: 'other', detail: null, started_at: '2027-12-01T12:00:30.000Z', ended_at: null, amount_ml: null, note: 'Bath',
  });
  const repeatedHour = Date.parse('2027-10-31T01:30:00Z');
  expect(save({}, repeatedHour)).toMatchObject({ started_at: '2027-10-31T01:30:00.000Z' });
});

it('takes an earlier day and time', () => {
  expect(save({ day: '2027-11-30', time: '18:00' })).toMatchObject({ started_at: '2027-11-30T17:00:00.000Z' });
});

it('needs no note with an activity', () => {
  expect(save({ note: ' ', activity: 'a' })).toEqual({
    kind: 'other', detail: null, started_at: '2027-12-01T12:00:30.000Z', ended_at: null, amount_ml: null, activity_id: 'a',
  });
});

it('rejects an empty note and a wrong time', () => {
  expect(save({ note: '  ' })).toBe('needNote');
  for (const wrong of [{ time: '' }, { day: '' }, { time: '13:01' }, { day: '2027-12-02' }, { day: '2027-03-28', time: '02:30' }]) {
    expect(save(wrong)).toBe('badTime');
  }
});
