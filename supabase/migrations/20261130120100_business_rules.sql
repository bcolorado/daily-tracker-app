-- =============================================================================
-- Business rules: "today" per user, schedule versioning, anti-cheat checks,
-- invite-code gate and profile bootstrap.
--
-- Rule violations raise SQLSTATE P0001 with a stable machine-readable message
-- (e.g. DATE_NOT_EDITABLE) that the client maps to a user-facing text.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Helpers
-- -----------------------------------------------------------------------------

-- Current calendar date in the user's profile time zone.
create function private.user_today(p_user_id uuid default auth.uid())
returns date
language sql
stable
security definer
set search_path = ''
as $$
  select (
    now() at time zone coalesce(
      (select p.timezone from public.profiles p where p.id = p_user_id),
      'America/Bogota'
    )
  )::date;
$$;

-- True when the current request comes from a signed-in app user (PostgREST).
-- Anti-cheat rules only apply to them; SQL editor / service role (seeds,
-- maintenance) are trusted.
create function private.is_end_user_request()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(auth.jwt() ->> 'role', '') = 'authenticated';
$$;

-- Sorted, de-duplicated weekdays.
create function private.normalize_weekdays(days smallint[])
returns smallint[]
language sql
immutable
set search_path = ''
as $$
  select case
    when days is null then null
    else array(select distinct d from unnest(days) as d order by d)
  end;
$$;

-- Whether a task is scheduled on a given date, honoring schedule history.
create function private.is_task_scheduled_on(p_task_id uuid, p_date date)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select case t.type
      when 'one_time' then t.target_date = p_date
      else p_date >= t.start_date and coalesce((
        select extract(isodow from p_date)::smallint = any (s.days_of_week)
        from public.task_schedules s
        where s.task_id = t.id and s.effective_from <= p_date
        order by s.effective_from desc
        limit 1
      ), false)
    end
    from public.tasks t
    where t.id = p_task_id
  ), false);
$$;

create function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

alter table public.tasks alter column start_date set default private.user_today();

-- -----------------------------------------------------------------------------
-- updated_at triggers
-- -----------------------------------------------------------------------------
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

create trigger tasks_set_updated_at
  before update on public.tasks
  for each row execute function private.set_updated_at();

create trigger daily_notes_set_updated_at
  before update on public.daily_notes
  for each row execute function private.set_updated_at();

-- -----------------------------------------------------------------------------
-- tasks: normalization and immutability rules
-- -----------------------------------------------------------------------------
create function private.prepare_task()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today date := private.user_today(new.user_id);
  v_enforce boolean := private.is_end_user_request();
begin
  new.days_of_week := private.normalize_weekdays(new.days_of_week);

  if new.type = 'one_time' then
    new.start_date := new.target_date;
  end if;

  if tg_op = 'INSERT' then
    new.start_date := coalesce(new.start_date, v_today);
    new.archived_at := null;

    if v_enforce and new.start_date < v_today then
      raise exception using errcode = 'P0001', message = 'START_DATE_IN_PAST';
    end if;

    return new;
  end if;

  -- UPDATE
  if new.type is distinct from old.type then
    raise exception using errcode = 'P0001', message = 'TASK_TYPE_IMMUTABLE';
  end if;

  -- The start date (target date for one-time tasks) cannot rewrite the past.
  if v_enforce
     and new.start_date is distinct from old.start_date
     and (old.start_date < v_today or new.start_date < v_today) then
    raise exception using errcode = 'P0001', message = 'START_DATE_LOCKED';
  end if;

  -- archived_at is server-controlled: clients only toggle it.
  if new.archived_at is not null and old.archived_at is null then
    new.archived_at := now();
  elsif new.archived_at is not null then
    new.archived_at := old.archived_at;
  end if;

  return new;
end;
$$;

create trigger tasks_prepare
  before insert or update on public.tasks
  for each row execute function private.prepare_task();

-- Keeps public.task_schedules in sync. Schedule edits and (un)archiving apply
-- from "today" onward so past days keep the schedule they had.
create function private.sync_task_schedule()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_days smallint[];
  v_old_days smallint[];
begin
  if new.type <> 'recurring' then
    return null;
  end if;

  v_days := case when new.archived_at is null then new.days_of_week else '{}'::smallint[] end;

  if tg_op = 'INSERT' or new.start_date is distinct from old.start_date then
    -- New task, or a task that has not started yet: no history to preserve.
    delete from public.task_schedules where task_id = new.id;
    insert into public.task_schedules (task_id, user_id, days_of_week, effective_from)
    values (new.id, new.user_id, v_days, new.start_date);
    return null;
  end if;

  v_old_days := case when old.archived_at is null then old.days_of_week else '{}'::smallint[] end;

  if v_days is distinct from v_old_days then
    insert into public.task_schedules (task_id, user_id, days_of_week, effective_from)
    values (
      new.id,
      new.user_id,
      v_days,
      greatest(private.user_today(new.user_id), new.start_date)
    )
    on conflict (task_id, effective_from)
      do update set days_of_week = excluded.days_of_week;
  end if;

  return null;
end;
$$;

create trigger tasks_sync_schedule
  after insert or update on public.tasks
  for each row execute function private.sync_task_schedule();

-- -----------------------------------------------------------------------------
-- task_completions: anti-cheat (only today, only scheduled, not archived)
-- -----------------------------------------------------------------------------
create function private.validate_task_completion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_end_user_request() then
    return new;
  end if;

  if new.date <> private.user_today(new.user_id) then
    raise exception using errcode = 'P0001', message = 'DATE_NOT_EDITABLE';
  end if;

  if exists (
    select 1 from public.tasks t where t.id = new.task_id and t.archived_at is not null
  ) then
    raise exception using errcode = 'P0001', message = 'TASK_ARCHIVED';
  end if;

  if not private.is_task_scheduled_on(new.task_id, new.date) then
    raise exception using errcode = 'P0001', message = 'TASK_NOT_SCHEDULED';
  end if;

  new.completed_at := now();
  return new;
end;
$$;

create trigger task_completions_validate
  before insert on public.task_completions
  for each row execute function private.validate_task_completion();

-- -----------------------------------------------------------------------------
-- daily_notes: only today's note is writable
-- -----------------------------------------------------------------------------
create function private.validate_daily_note()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_today date;
begin
  if not private.is_end_user_request() then
    return new;
  end if;

  v_today := private.user_today(new.user_id);

  if new.date <> v_today or (tg_op = 'UPDATE' and old.date <> v_today) then
    raise exception using errcode = 'P0001', message = 'DATE_NOT_EDITABLE';
  end if;

  return new;
end;
$$;

create trigger daily_notes_validate
  before insert or update on public.daily_notes
  for each row execute function private.validate_daily_note();

-- -----------------------------------------------------------------------------
-- Auth: invite-code gate + profile bootstrap
-- -----------------------------------------------------------------------------

-- Rejects sign-ups whose metadata.invite_code does not match
-- private.app_settings('invite_code'). No code configured = registration closed.
create function private.validate_invite_code()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_expected text;
begin
  select s.value into v_expected
  from private.app_settings s
  where s.key = 'invite_code';

  if v_expected is null
     or coalesce(new.raw_user_meta_data ->> 'invite_code', '') <> v_expected then
    raise exception using errcode = 'P0001', message = 'INVALID_INVITE_CODE';
  end if;

  -- Never persist the code in the user's metadata.
  new.raw_user_meta_data := new.raw_user_meta_data - 'invite_code';
  return new;
end;
$$;

create trigger on_auth_user_validate_invite
  before insert on auth.users
  for each row execute function private.validate_invite_code();

create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_timezone text := new.raw_user_meta_data ->> 'timezone';
begin
  insert into public.profiles (id, display_name, timezone)
  values (
    new.id,
    nullif(left(btrim(new.raw_user_meta_data ->> 'display_name'), 60), ''),
    case
      when v_timezone is not null and private.is_valid_time_zone(v_timezone) then v_timezone
      else 'America/Bogota'
    end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();
