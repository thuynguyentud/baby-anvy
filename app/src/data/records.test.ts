import { describe, expect, it } from 'vitest';
import { createRecord, editRecord, setDeleted } from './records';

const at = (minute: number) => new Date(Date.UTC(2027, 2, 31, 10, minute));

describe('records', () => {
  it('creates a visible record', () => {
    expect(createRecord({ title: 'A' }, 'x', at(0))).toEqual({
      title: 'A', id: 'x', updated_at: '2027-03-31T10:00:00.000Z', deleted_at: null, user_id: null, pending: 1,
    });
  });

  it('keeps identity when edited', () => {
    const old = { ...createRecord({ title: 'A' }, 'x', at(0)), user_id: 'me' };
    expect(editRecord(old, { title: 'B' }, at(5))).toEqual({
      title: 'B', id: 'x', updated_at: '2027-03-31T10:05:00.000Z', deleted_at: null, user_id: 'me', pending: 1,
    });
  });

  it('always makes the newer edit win, even if the clock moved back', () => {
    const old = createRecord({ title: 'A' }, 'x', at(30));
    expect(editRecord(old, { title: 'B' }, at(0)).updated_at > old.updated_at).toBe(true);
  });

  it('hides and restores without losing content', () => {
    const old = createRecord({ title: 'A' }, 'x', at(0));
    const hidden = setDeleted(old, true, at(1));
    expect(hidden).toMatchObject({ title: 'A', deleted_at: hidden.updated_at });
    const back = setDeleted(hidden, false, at(2));
    expect(back.deleted_at).toBeNull();
    expect(back.updated_at > hidden.updated_at).toBe(true);
  });
});
