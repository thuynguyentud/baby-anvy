import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../../data/db';
import { addLog, startLog, stopLog } from '../../data/logs';
import { feedChoice, loadTodayLogs, msSince } from './todayLogs';

const at = (hour: number, minute = 0) => new Date(2027, 2, 31, hour, minute).toISOString();

beforeEach(() => db.logs.clear());

describe('feedChoice', () => {
  it('starts with left when nothing is logged', async () => {
    expect(feedChoice(await loadTodayLogs(), null)).toBe('left');
  });

  it('follows the last feed until the user picks another side', async () => {
    await addLog({ kind: 'feed', detail: 'right', started_at: at(8), ended_at: at(9), amount_ml: null });
    const logs = await loadTodayLogs();
    expect(feedChoice(logs, null)).toBe('right');
    expect(feedChoice(logs, 'left')).toBe('left');
  });

  it('shows the side of the running feed, also after it stopped', async () => {
    await startLog({ kind: 'feed', detail: 'bottle' });
    const logs = await loadTodayLogs();
    expect(feedChoice(logs, 'left')).toBe('bottle');
    await stopLog(logs.running.feed!);
    expect(feedChoice(await loadTodayLogs(), null)).toBe('bottle');
  });
});

it('counts from the end of a sleep and from the time of a nappy', async () => {
  await addLog({ kind: 'sleep', detail: null, started_at: at(8), ended_at: at(9), amount_ml: null });
  await addLog({ kind: 'diaper', detail: 'wet', started_at: at(8, 30), ended_at: null, amount_ml: null });
  const { last } = await loadTodayLogs();
  const now = Date.parse(at(10));
  expect(msSince(last.sleep!, now)).toBe(60 * 60_000);
  expect(msSince(last.diaper!, now)).toBe(90 * 60_000);
});
