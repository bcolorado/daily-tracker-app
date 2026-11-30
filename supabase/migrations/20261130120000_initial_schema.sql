-- =============================================================================
-- Initial schema: tables, constraints and indexes.
-- Business rules live in the next migration; RLS and grants in the one after.
-- =============================================================================

-- Internal objects that must never be reachable through the Data API.
-- (Only the `public` schema is exposed by PostgREST.)
create schema if not exists private;
revoke all on schema private from public;

-- Key/value settings readable only by privileged roles (e.g. the invite code).
create table private.app_settings (
  key text primary key,
  value text not null
);
revoke all on table private.app_settings from public;

-- Returns true when `tz` is a valid IANA time zone known to Postgres.
create function private.is_valid_time_zone(tz text)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
begin
  perform now() at time zone tz;
  return true;
exception
  when invalid_parameter_value then
    return false;
end;
$$;

-- -----------------------------------------------------------------------------
-- profiles: one row per auth user, created by a trigger on sign-up.
-- -----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 60),
  timezone text not null default 'America/Bogota'
    check (private.is_valid_time_zone(timezone)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.profiles.timezone is
  'IANA time zone. Defines what "today" means for the anti-cheat rules.';

-- -----------------------------------------------------------------------------
-- tasks
-- -----------------------------------------------------------------------------
create type public.task_type as enum ('recurring', 'one_time');

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references public.profiles (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  description text check (char_length(description) <= 500),
  emoji text not null default '✅' check (char_length(emoji) between 1 and 16),
  color text not null default 'indigo' check (
    color in ('slate', 'red', 'orange', 'amber', 'green', 'teal', 'sky', 'indigo', 'violet', 'pink')
  ),
  type public.task_type not null,
  -- Current weekly schedule (ISO weekdays, 1 = Monday ... 7 = Sunday). Recurring only.
  -- Historical schedules are kept in public.task_schedules.
  days_of_week smallint[],
  -- The only day a one-time task is scheduled.
  target_date date,
  -- First day the task counts. Set by trigger when omitted.
  start_date date not null,
  archived_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Allows child tables to reference (id, user_id) so ownership can never diverge.
  constraint tasks_id_user_id_key unique (id, user_id),

  constraint tasks_schedule_shape check (
    (
      type = 'recurring'
      and target_date is null
      and days_of_week is not null
      and cardinality(days_of_week) between 1 and 7
      and days_of_week <@ array[1, 2, 3, 4, 5, 6, 7]::smallint[]
    )
    or (
      type = 'one_time'
      and days_of_week is null
      and target_date is not null
      and start_date = target_date
    )
  )
);

create index tasks_user_id_sort_order_idx on public.tasks (user_id, sort_order);

-- -----------------------------------------------------------------------------
-- task_schedules: versioned weekly schedule of recurring tasks.
-- A version applies from `effective_from` until the next version starts.
-- An empty `days_of_week` means "not scheduled" (used while archived).
-- Rows are written exclusively by triggers on public.tasks.
-- -----------------------------------------------------------------------------
create table public.task_schedules (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null,
  user_id uuid not null,
  days_of_week smallint[] not null
    check (days_of_week <@ array[1, 2, 3, 4, 5, 6, 7]::smallint[]),
  effective_from date not null,
  created_at timestamptz not null default now(),

  constraint task_schedules_task_id_effective_from_key unique (task_id, effective_from),
  constraint task_schedules_task_fkey foreign key (task_id, user_id)
    references public.tasks (id, user_id) on delete cascade
);

create index task_schedules_user_id_idx on public.task_schedules (user_id);

-- -----------------------------------------------------------------------------
-- task_completions: one row per task per completed day.
-- -----------------------------------------------------------------------------
create table public.task_completions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null,
  user_id uuid not null default auth.uid(),
  date date not null,
  completed_at timestamptz not null default now(),

  constraint task_completions_task_id_date_key unique (task_id, date),
  constraint task_completions_task_fkey foreign key (task_id, user_id)
    references public.tasks (id, user_id) on delete cascade
);

create index task_completions_user_id_date_idx on public.task_completions (user_id, date);

-- -----------------------------------------------------------------------------
-- daily_notes: optional reflection, one per user per day.
-- -----------------------------------------------------------------------------
create table public.daily_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid()
    references public.profiles (id) on delete cascade,
  date date not null,
  content text not null check (char_length(content) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint daily_notes_user_id_date_key unique (user_id, date)
);
