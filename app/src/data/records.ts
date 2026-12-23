import type { Instant, SyncFields } from './types';

/** Always later than the previous edit, even if the phone's clock moved back. */
export function nextUpdatedAt(previous: Instant | null, now: Date): Instant {
  const last = previous === null ? 0 : new Date(previous).getTime() + 1;
  return new Date(Math.max(now.getTime(), last)).toISOString();
}

export function createRecord<C extends object>(content: C, id: string, now: Date): C & SyncFields {
  return { ...content, id, updated_at: nextUpdatedAt(null, now), deleted_at: null, user_id: null, pending: 1 };
}

/** Replaces the content of a record and keeps its identity. */
export function editRecord<C extends object>(old: SyncFields, content: C, now: Date): C & SyncFields {
  return {
    ...content,
    id: old.id,
    user_id: old.user_id,
    deleted_at: old.deleted_at,
    updated_at: nextUpdatedAt(old.updated_at, now),
    pending: 1,
  };
}

/** Records are hidden, never removed, so the other phone learns about it. */
export function setDeleted<R extends SyncFields>(old: R, deleted: boolean, now: Date): R {
  const updated_at = nextUpdatedAt(old.updated_at, now);
  return { ...old, updated_at, deleted_at: deleted ? updated_at : null, pending: 1 };
}
