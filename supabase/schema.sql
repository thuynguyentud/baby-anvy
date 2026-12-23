-- Tables and access rules for syncing two phones (BB-008).
-- Field names follow design-principles/data.md.
-- Run once in the Supabase SQL Editor. If anything fails, nothing is created.

begin;

create table public.logs (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id),
  kind text not null check (kind in ('feed', 'sleep', 'diaper', 'other')),
  started_at timestamptz not null,
  ended_at timestamptz,
  detail text,
  amount_ml numeric check (amount_ml >= 0),
  note text check (char_length(note) <= 200),
  updated_at timestamptz not null,
  deleted_at timestamptz,
  -- When the server stored this version. Phones ask for "everything since", which
  -- updated_at cannot answer: an edit made offline arrives later than its updated_at.
  synced_at timestamptz not null default now(),
  constraint logs_detail_matches_kind check (
    case kind
      when 'feed' then detail is not null and detail in ('left', 'right', 'bottle')
      when 'diaper' then detail is not null and detail in ('wet', 'dirty', 'both')
      else detail is null
    end
  ),
  constraint logs_note_only_for_other check ((kind = 'other') = (note is not null))
);

create table public.events (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id),
  title text not null,
  date date not null,
  -- Local time of day as HH:MM, the same text the phone stores.
  time text not null check (time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  updated_at timestamptz not null,
  deleted_at timestamptz,
  synced_at timestamptz not null default now()
);

create index logs_user_synced on public.logs (user_id, synced_at);
create index events_user_synced on public.events (user_id, synced_at);

-- The newest edit wins: an older or repeated version is skipped without an error.
create function public.keep_newest() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.updated_at <= old.updated_at then
    return null;
  end if;
  new.synced_at := now();
  return new;
end;
$$;

create trigger logs_keep_newest before insert or update on public.logs
  for each row execute function public.keep_newest();
create trigger events_keep_newest before insert or update on public.events
  for each row execute function public.keep_newest();

-- Signed out: no access. Signed in: only your own rows, and no real deletes,
-- because deleted records are only hidden (deleted_at).
revoke all on public.logs, public.events from anon, authenticated;
grant select, insert, update on public.logs, public.events to authenticated;

alter table public.logs enable row level security;
alter table public.events enable row level security;

create policy "Own logs" on public.logs for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "Own events" on public.events for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

commit;
