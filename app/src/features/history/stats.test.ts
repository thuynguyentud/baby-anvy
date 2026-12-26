import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { DiaperDetail, Log, LogContent } from '../../data/types';
import { dayStats, mondayOf, msOnDay, weekStats } from './stats';

beforeAll(() => void vi.stubEnv('TZ', 'Europe/Berlin'));
afterAll(() => void vi.unstubAllEnvs());

const HOUR = 3_600_000;
const NOW = Date.parse('2027-12-01T12:00:00Z');
const stored = (content: LogContent): Log => ({
  ...content, id: 'x', updated_at: content.started_at, deleted_at: null, user_id: null,
});
const at = (text: string) => new Date(text).toISOString();
const sleep = (start: string, end: string | null) => stored({
  kind: 'sleep', detail: null, started_at: at(start), ended_at: end && at(end), amount_ml: null,
});
const feed = (detail: 'left' | 'bottle', amount_ml: number | null) => stored({
  kind: 'feed', detail, started_at: at('2027-03-05T10:00'), ended_at: at('2027-03-05T10:20'), amount_ml,
});
const diaper = (detail: DiaperDetail) => stored({
  kind: 'diaper', detail, started_at: at('2027-03-05T09:00'), ended_at: null, amount_ml: null,
});

describe('sleep', () => {
  it('is split at midnight', () => {
    const night = sleep('2027-03-05T22:00', '2027-03-06T01:30');
    expect(dayStats([night], '2027-03-05', NOW).sleepMs).toBe(2 * HOUR);
    expect(dayStats([night], '2027-03-06', NOW).sleepMs).toBe(1.5 * HOUR);
    expect(dayStats([night], '2027-03-07', NOW)).toMatchObject({ sleepMs: 0, empty: true });
  });

  it('counts the real hours when the clocks change', () => {
    expect(msOnDay(sleep('2027-03-27T23:00', '2027-03-28T04:00'), '2027-03-28', NOW)).toBe(3 * HOUR);
  });

  it('counts sleep in progress until now', () => {
    const running = sleep('2027-11-30T23:00', null);
    expect(dayStats([running], '2027-11-30', NOW).sleepMs).toBe(HOUR);
    expect(dayStats([running], '2027-12-01', NOW).sleepMs).toBe(13 * HOUR);
  });
});

it('counts feeds, bottle milk and nappies', () => {
  const logs = [
    feed('left', 40), feed('bottle', 90), feed('bottle', null), feed('bottle', 60),
    diaper('wet'), diaper('dirty'), diaper('both'),
  ];
  expect(dayStats(logs, '2027-03-05', NOW))
    .toEqual({ empty: false, feeds: 4, bottleMl: 150, sleepMs: 0, diapers: 3, wet: 2, dirty: 2 });
  expect(dayStats(logs, '2027-03-06', NOW).empty).toBe(true);
});

describe('weeks', () => {
  it('start on Monday', () => {
    expect(['2027-03-01', '2027-03-05', '2027-03-07', '2027-03-08'].map(mondayOf))
      .toEqual(['2027-03-01', '2027-03-01', '2027-03-01', '2027-03-08']);
  });

  it('average the finished days that have records', () => {
    const logs = [
      feed('bottle', 90), feed('bottle', 60), feed('left', null), diaper('both'),
      sleep('2027-03-03T22:00', '2027-03-04T02:00'),
    ];
    // Recorded on 3 and 5 March. The 4th only has the end of the night.
    expect(weekStats(logs, '2027-03-01', '2027-03-20', NOW))
      .toEqual({ monday: '2027-03-01', days: 2, feeds: 1.5, bottleMl: 75, sleepMs: HOUR, wet: 0.5, dirty: 0.5 });
    // On 5 March that day is not finished.
    expect(weekStats(logs, '2027-03-01', '2027-03-05', NOW)).toMatchObject({ days: 1, feeds: 0, sleepMs: 2 * HOUR });
    expect(weekStats(logs, '2027-03-08', '2027-03-20', NOW)).toMatchObject({ days: 0, feeds: 0 });
  });
});
