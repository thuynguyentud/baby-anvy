import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { FeedContent, Log, LogContent, SleepContent } from '../../data/types';
import { type EntryForm, formFromLog, newForm, toContent } from './entry';

beforeAll(() => void vi.stubEnv('TZ', 'Europe/Berlin'));
afterAll(() => void vi.unstubAllEnvs());

const NOW = Date.parse('2027-12-01T12:00:00Z');
const stored = (content: LogContent): Log => ({
  ...content, id: 'x', updated_at: content.started_at, deleted_at: null, user_id: null,
});
const sleep = (started_at: string, ended_at: string | null): SleepContent => ({
  kind: 'sleep', detail: null, started_at, ended_at, amount_ml: null,
});
const feed = (rest: Partial<FeedContent> = {}): FeedContent => ({
  kind: 'feed', detail: 'left', started_at: '2027-03-05T09:00:12.345Z', ended_at: '2027-03-05T09:20:48.900Z',
  amount_ml: null, ...rest,
});
const form = (rest: Partial<EntryForm>): EntryForm => ({ ...newForm('2027-03-05', NOW, 'left'), ...rest });
const add = (rest: Partial<EntryForm>, now = NOW) => toContent(form(rest), now, null);
const edit = (content: LogContent, rest: Partial<EntryForm> = {}, now = NOW) =>
  toContent({ ...formFromLog(stored(content), now, 'left'), ...rest }, now, stored(content));

it('runs in German time', () => expect(new Date('2027-07-01T12:00Z').getHours()).toBe(14));

describe('starting values', () => {
  it('uses noon on a past day', () => {
    expect(newForm('2027-03-05', NOW, 'right')).toMatchObject({ start: '12:00', end: '12:15', feedDetail: 'right' });
  });

  it('uses the last half hour today, and can always be saved', () => {
    expect(newForm('2027-12-01', NOW, 'left')).toMatchObject({ start: '12:30', end: '12:45' });
    const justAfterMidnight = Date.parse('2027-11-30T23:05:30Z');
    const values = newForm('2027-12-01', justAfterMidnight, 'left');
    expect(values).toMatchObject({ start: '00:00', end: '00:05' });
    expect(toContent(values, justAfterMidnight, null)).toMatchObject({ kind: 'feed' });
  });
});

describe('times', () => {
  it('puts an end before the start on the next day', () => {
    expect(add({ kind: 'sleep', start: '22:00', end: '01:30' }))
      .toEqual(sleep('2027-03-05T21:00:00.000Z', '2027-03-06T00:30:00.000Z'));
    expect(add({ kind: 'sleep', start: '22:00', end: '00:00' })).toMatchObject({ ended_at: '2027-03-05T23:00:00.000Z' });
  });

  it('rejects empty times', () => {
    expect(add({ start: '' })).toBe('badTime');
    expect(add({ end: '' })).toBe('badTime');
    for (const start of ['1', '14', '143', '14:3', '25:00', '24:00', '12:60']) expect(add({ start })).toBe('badTime');
    expect(add({ kind: 'diaper', start: '' })).toBe('badTime');
    expect(add({ kind: 'diaper', end: '' })).toMatchObject({ kind: 'diaper', ended_at: null });
  });

  it('rejects times still to come', () => {
    const today = { day: '2027-12-01' };
    expect(add({ ...today, kind: 'diaper', start: '13:00' })).toMatchObject({ kind: 'diaper' });
    expect(add({ ...today, kind: 'diaper', start: '13:01' })).toBe('badTime');
    expect(add({ ...today, start: '12:50', end: '13:01' })).toBe('badTime');
    expect(add({ ...today, start: '12:50', end: '01:00' })).toBe('badTime');
  });

  it('allows up to 16 hours', () => {
    expect(add({ start: '06:00', end: '22:00' })).toMatchObject({ kind: 'feed' });
    expect(add({ start: '06:00', end: '22:01' })).toBe('tooLong');
    expect(add({ start: '12:00', end: '11:50' })).toBe('tooLong');
  });
});

describe('clock changes in Germany', () => {
  it('counts the real length of a night', () => {
    // 28 March 2027: 02:00 becomes 03:00. 31 October 2027: 03:00 becomes 02:00.
    expect(add({ day: '2027-03-27', kind: 'sleep', start: '23:00', end: '04:00' }))
      .toEqual(sleep('2027-03-27T22:00:00.000Z', '2027-03-28T02:00:00.000Z'));
    expect(add({ day: '2027-10-30', kind: 'sleep', start: '23:00', end: '04:00' }))
      .toEqual(sleep('2027-10-30T21:00:00.000Z', '2027-10-31T03:00:00.000Z'));
  });

  it('rejects a time that was skipped', () => {
    expect(add({ day: '2027-03-28', kind: 'diaper', start: '02:30' })).toBe('badTime');
    // Not to be mistaken for 02:30 a day later.
    expect(add({ day: '2027-03-28', kind: 'sleep', start: '01:30', end: '02:30' })).toBe('tooLong');
  });

  it('finds an end in the repeated hour', () => {
    expect(add({ day: '2027-10-31', start: '02:50', end: '02:10' }))
      .toMatchObject({ started_at: '2027-10-31T00:50:00.000Z', ended_at: '2027-10-31T01:10:00.000Z' });
  });

  it('keeps which of the repeated hours was stored', () => {
    const log = feed({ started_at: '2027-10-31T01:10:05.000Z', ended_at: '2027-10-31T01:30:05.000Z' });
    expect(edit(log, { feedDetail: 'right' })).toEqual({ ...log, detail: 'right' });
    expect(edit(log, { end: '02:40' })).toEqual({ ...log, ended_at: '2027-10-31T01:40:00.000Z' });
  });
});

describe('editing', () => {
  it('changes nothing that was not touched', () => {
    for (const log of [feed(), feed({ amount_ml: 40 }), feed({ detail: 'bottle', amount_ml: 90 }),
      sleep('2027-03-05T21:00:01.000Z', '2027-03-06T00:30:02.000Z')]) {
      expect(edit(log)).toEqual(log);
    }
    expect(edit(feed(), { start: '09:55' })).toEqual(feed({ started_at: '2027-03-05T08:55:00.000Z' }));
    expect(edit(feed(), { end: '10:30' })).toEqual(feed({ ended_at: '2027-03-05T09:30:00.000Z' }));
  });

  it('moves the end to the same day when the start moves past midnight', () => {
    const night = sleep('2027-03-05T21:00:01.000Z', '2027-03-06T00:30:02.000Z');
    expect(edit(night, { start: '00:30' })).toMatchObject({ ended_at: '2027-03-05T00:30:00.000Z' });
  });

  it('accepts an end in the same minute as a start with seconds', () => {
    expect(edit(feed(), { end: '10:00' })).toEqual(feed({ ended_at: feed().started_at }));
  });

  it('does not shorten a log of more than a day by itself', () => {
    expect(edit(sleep('2027-03-05T21:00:00.000Z', '2027-03-07T00:30:00.000Z'))).toBe('tooLong');
  });

  it('changes the kind and drops what does not belong to it', () => {
    const bottle = feed({ detail: 'bottle', amount_ml: 90 });
    expect(edit(bottle, { kind: 'sleep' })).toEqual(sleep(bottle.started_at, bottle.ended_at));
    expect(edit(bottle, { kind: 'diaper', diaperDetail: 'both' })).toEqual({
      kind: 'diaper', detail: 'both', started_at: bottle.started_at, ended_at: null, amount_ml: null,
    });
    expect(edit(bottle, { feedDetail: 'left' })).toEqual(feed());
  });
});

describe('another day', () => {
  it('moves a log and keeps its length', () => {
    expect(edit(feed(), { day: '2027-03-04' }))
      .toEqual(feed({ started_at: '2027-03-04T09:00:00.000Z', ended_at: '2027-03-04T09:20:00.000Z' }));
  });

  it('rejects a missing day or one still to come', () => {
    expect(add({ day: '' })).toBe('badTime');
    expect(add({ day: '2027-12-02' })).toBe('badTime');
  });
});

describe('other activities', () => {
  const bath: LogContent = {
    kind: 'other', detail: null, started_at: '2027-03-05T09:00:12.345Z', ended_at: null, amount_ml: null, note: 'Bath',
  };

  it('needs a note and has no end', () => {
    expect(add({ kind: 'other', note: ' ' })).toBe('needNote');
    expect(add({ kind: 'other', note: ' Bath ', start: '10:00', end: '' }))
      .toEqual({ ...bath, started_at: '2027-03-05T09:00:00.000Z' });
  });

  it('needs no note with an activity', () => {
    const { note, ...rest } = bath;
    const own: LogContent = { ...rest, activity_id: 'a' };
    expect(add({ kind: 'other', activity: 'a', start: '10:00' })).toEqual({ ...own, started_at: '2027-03-05T09:00:00.000Z' });
    expect(edit(own)).toEqual(own);
    expect(edit(own, { note: 'Warm' })).toEqual({ ...own, note: 'Warm' });
    expect(edit(own, { activity: null })).toBe('needNote');
    expect(edit(own, { kind: 'diaper' })).not.toHaveProperty('activity_id');
  });

  it('keeps what was not touched and drops the note with the kind', () => {
    expect(edit(bath)).toEqual(bath);
    expect(edit(bath, { kind: 'sleep', end: '10:20' })).toEqual(sleep(bath.started_at, '2027-03-05T09:20:00.000Z'));
  });
});

describe('a log in progress', () => {
  const running = feed({ ended_at: null });

  it('stays in progress until an end is entered', () => {
    expect(edit(running)).toEqual(running);
    expect(edit(running, { feedDetail: 'right', start: '09:50' }))
      .toEqual({ ...running, detail: 'right', started_at: '2027-03-05T08:50:00.000Z' });
    expect(edit(running, { end: '10:20' })).toEqual({ ...running, ended_at: '2027-03-05T09:20:00.000Z' });
  });

  it('keeps the end if it was stopped while the sheet was open', () => {
    expect(toContent(formFromLog(stored(running), NOW, 'left'), NOW, stored(feed()))).toEqual(feed());
  });
});

describe('milk amount', () => {
  const bottle = (amount: string) => add({ feedDetail: 'bottle', amount });

  it('takes positive whole numbers or nothing', () => {
    expect(bottle('90')).toMatchObject({ amount_ml: 90 });
    expect(bottle(' ')).toMatchObject({ amount_ml: null });
    for (const amount of ['0', '-5', '1.5', '1,5', '1e2', 'abc']) expect(bottle(amount)).toBe('badAmount');
  });

  it('ignores the hidden field for other feeds', () => {
    expect(add({ feedDetail: 'left', amount: 'abc' })).toMatchObject({ amount_ml: null });
  });
});
