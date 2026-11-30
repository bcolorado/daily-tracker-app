-- =============================================================================
-- Row Level Security and privileges.
-- Principle: deny by default, grant the minimum each table needs.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Privileges
-- -----------------------------------------------------------------------------

-- Supabase grants ALL on new public tables to anon/authenticated by default.
-- Start from zero; anon gets nothing.
revoke all on public.profiles, public.tasks, public.task_schedules,
  public.task_completions, public.daily_notes
  from anon, authenticated;

-- Private helpers: nobody by default; authenticated may only run the two used
-- in RLS policies, column defaults and check constraints.
revoke all on all functions in schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.user_today(uuid) to authenticated;
grant execute on function private.is_valid_time_zone(text) to authenticated;

-- profiles: rows are created by trigger; only these fields are user-editable.
grant select on public.profiles to authenticated;
grant update (display_name, timezone) on public.profiles to authenticated;

-- tasks: user_id comes from auth.uid(); type is immutable after creation.
grant select, delete on public.tasks to authenticated;
grant insert (title, description, emoji, color, type, days_of_week, target_date, start_date, sort_order)
  on public.tasks to authenticated;
grant update (title, description, emoji, color, days_of_week, target_date, start_date, archived_at, sort_order)
  on public.tasks to authenticated;

-- task_schedules: read-only, maintained by triggers.
grant select on public.task_schedules to authenticated;

-- task_completions: insert/delete only (no edits).
grant select, delete on public.task_completions to authenticated;
grant insert (task_id, date) on public.task_completions to authenticated;

-- daily_notes (date is updatable only so upserts work; policies + trigger pin it to today)
grant select, delete on public.daily_notes to authenticated;
grant insert (date, content) on public.daily_notes to authenticated;
grant update (date, content) on public.daily_notes to authenticated;

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.task_schedules enable row level security;
alter table public.task_completions enable row level security;
alter table public.daily_notes enable row level security;

-- profiles
create policy "profiles: read own"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "profiles: update own"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- tasks
create policy "tasks: read own"
  on public.tasks for select to authenticated
  using (user_id = (select auth.uid()));

create policy "tasks: insert own"
  on public.tasks for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "tasks: update own"
  on public.tasks for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "tasks: delete own"
  on public.tasks for delete to authenticated
  using (user_id = (select auth.uid()));

-- task_schedules
create policy "task_schedules: read own"
  on public.task_schedules for select to authenticated
  using (user_id = (select auth.uid()));

-- task_completions: only today's rows can be created or removed.
create policy "task_completions: read own"
  on public.task_completions for select to authenticated
  using (user_id = (select auth.uid()));

create policy "task_completions: insert own today"
  on public.task_completions for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and date = (select private.user_today())
  );

create policy "task_completions: delete own today"
  on public.task_completions for delete to authenticated
  using (
    user_id = (select auth.uid())
    and date = (select private.user_today())
  );

-- daily_notes: only today's note can be written.
create policy "daily_notes: read own"
  on public.daily_notes for select to authenticated
  using (user_id = (select auth.uid()));

create policy "daily_notes: insert own today"
  on public.daily_notes for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and date = (select private.user_today())
  );

create policy "daily_notes: update own today"
  on public.daily_notes for update to authenticated
  using (
    user_id = (select auth.uid())
    and date = (select private.user_today())
  )
  with check (
    user_id = (select auth.uid())
    and date = (select private.user_today())
  );

create policy "daily_notes: delete own today"
  on public.daily_notes for delete to authenticated
  using (
    user_id = (select auth.uid())
    and date = (select private.user_today())
  );
