import { liveQuery } from 'dexie';
import { useSyncExternalStore } from 'react';
import { db, SHARED_TABLES } from './db';
import { remote, supabase } from './supabase';
import { syncRecords } from './syncRecords';
import type { SyncFields } from './types';

export interface SyncStatus {
  /** Email of the signed-in account; null when signed out. */
  account: string | null;
  state: 'busy' | 'ok' | 'offline' | 'failed';
  syncedAt: Date | null;
}
export type SignInError = 'badLogin' | 'offlineLogin' | 'loginFailed';

const ACCOUNT_KEY = 'account';
const CHECK_EVERY_MS = 30_000;
/** Lets a few quick taps go out together. */
const AFTER_CHANGE_MS = 1_000;

// Remembered separately, because without a network an old session cannot be read back
// and the phone would look signed out.
let status: SyncStatus = { account: readAccount(), state: 'busy', syncedAt: null };
const listeners = new Set<() => void>();

function update(part: Partial<SyncStatus>) {
  status = { ...status, ...part };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const useSync = (): SyncStatus => useSyncExternalStore(subscribe, () => status);

function readAccount(): string | null {
  try {
    return localStorage.getItem(ACCOUNT_KEY);
  } catch {
    return null;
  }
}

function setAccount(account: string | null) {
  try {
    if (account === null) localStorage.removeItem(ACCOUNT_KEY);
    else localStorage.setItem(ACCOUNT_KEY, account);
  } catch {}
  if (account !== status.account) update({ account, state: 'busy', syncedAt: null });
}

/** Resolves to null once signed in. */
export async function signIn(email: string, password: string): Promise<SignInError | null> {
  if (!navigator.onLine) return 'offlineLogin';
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return error.status === 400 ? 'badLogin' : 'loginFailed';
  setAccount(data.user.email ?? email);
  void syncNow();
  return null;
}

let running = false;
let again = false;

/** One sync at a time; a request during a sync runs once more afterwards. */
async function syncNow(): Promise<void> {
  if (status.account === null) return;
  if (!navigator.onLine) return update({ state: 'offline' });
  if (running) {
    again = true;
    return;
  }
  running = true;
  // A routine check should not make the text flicker.
  if (status.state !== 'ok') update({ state: 'busy' });
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (!data.session) {
      setAccount(null);
      return;
    }
    await syncRecords(db, remote, data.session.user.id);
    update({ state: 'ok', syncedAt: new Date() });
  } catch (error) {
    console.warn('Sync failed', error);
    update({ state: navigator.onLine ? 'failed' : 'offline' });
  } finally {
    running = false;
    if (again) {
      again = false;
      void syncNow();
    }
  }
}

/** Keeps this phone in sync while the app is open. Call once. */
export function startSync() {
  supabase.auth.onAuthStateChange((event) => {
    // Also happens when the server no longer accepts this phone's session.
    if (event === 'SIGNED_OUT') setAccount(null);
  });
  const syncIfVisible = () => {
    if (document.visibilityState === 'visible') void syncNow();
  };
  window.addEventListener('online', () => void syncNow());
  window.addEventListener('offline', () => update({ state: 'offline' }));
  document.addEventListener('visibilitychange', syncIfVisible);
  window.setInterval(syncIfVisible, CHECK_EVERY_MS);

  let timer: number | undefined;
  liveQuery(async () => {
    const waiting: string[] = [];
    for (const name of SHARED_TABLES) {
      const records = await db.table<SyncFields>(name).where('pending').equals(1).toArray();
      waiting.push(...records.map((record) => record.updated_at));
    }
    return waiting.join();
  }).subscribe({
    next: (waiting) => {
      if (waiting === '') return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void syncNow(), AFTER_CHANGE_MS);
    },
    error: (error: unknown) => console.warn('Cannot watch for changes', error),
  });
  void syncNow();
}
