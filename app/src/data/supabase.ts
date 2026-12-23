import { createClient } from '@supabase/supabase-js';
import type { PullPosition, Remote, RemoteRow } from './syncRecords';

// Both values are public by design: they are part of the web page. What protects the data is
// signing in, plus the access rules in supabase/schema.sql. Never put a secret key here.
const URL = 'https://tvugehxesrqfuznkpwme.supabase.co';
const PUBLISHABLE_KEY = 'sb_publishable_vzjTXMWaRleQzhMRyqk2OQ_EXES4oTQ';

export const supabase = createClient(URL, PUBLISHABLE_KEY, {
  // The part after # in the address belongs to the app's own screens.
  auth: { detectSessionInUrl: false },
});

export const remote: Remote = {
  async push(table, rows) {
    const { error } = await supabase.from(table).upsert(rows, { onConflict: 'id' });
    if (error) throw error;
  },
  async pull(table, after, limit) {
    const { data, error } = await supabase.from(table).select('*')
      .or(afterFilter(after)).order('synced_at').order('id').limit(limit);
    if (error) throw error;
    return data as RemoteRow[];
  },
};

/** One batch shares a single synced_at, so the id decides where the next page starts. */
function afterFilter({ synced_at, id }: PullPosition): string {
  return `synced_at.gt."${synced_at}",and(synced_at.eq."${synced_at}",id.gt.${id})`;
}
