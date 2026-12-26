-- Own activity types (BB-016) and measurements (BB-007).
-- Run once in the Supabase SQL Editor, after schema.sql and BEFORE the new app version is published:
-- without it, phones with the new version cannot sync. If anything fails, nothing is changed.

begin;

create table public.activities (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id),
  name text not null check (char_length(name) between 1 and 30),
  updated_at timestamptz not null,
  deleted_at timestamptz,
  synced_at timestamptz not null default now()
);

create table public.measurements (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id),
  date date not null,
  weight_g integer check (weight_g > 0),
  length_mm integer check (length_mm > 0),
  updated_at timestamptz not null,
  deleted_at timestamptz,
  synced_at timestamptz not null default now(),
  constraint measurements_not_empty check (weight_g is not null or length_mm is not null)
);

-- No foreign key: a phone must be able to sync its logs whatever happened to the activity.
alter table public.logs add column activity_id uuid;
alter table public.logs drop constraint logs_note_only_for_other;
alter table public.logs add constraint logs_other_has_note_or_activity check (
  case when kind = 'other' then note is not null or activity_id is not null
    else note is null and activity_id is null
  end
);

create index activities_user_synced on public.activities (user_id, synced_at);
create index measurements_user_synced on public.measurements (user_id, synced_at);

create trigger activities_keep_newest before insert or update on public.activities
  for each row execute function public.keep_newest();
create trigger measurements_keep_newest before insert or update on public.measurements
  for each row execute function public.keep_newest();

revoke all on public.activities, public.measurements from anon, authenticated;
grant select, insert, update on public.activities, public.measurements to authenticated;

alter table public.activities enable row level security;
alter table public.measurements enable row level security;

create policy "Own activities" on public.activities for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "Own measurements" on public.measurements for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

commit;
