-- =============================================================================
-- Demo data for manual testing.
--
-- Usage (hosted project):
--   1. Register in the app first.
--   2. Replace the email below with yours.
--   3. Paste this file into Supabase Dashboard -> SQL Editor and run it.
--
-- It creates a few tasks starting 45 days ago and random completions for past
-- days, so streaks, calendar and stats have something to show.
-- Running it twice duplicates the tasks.
-- =============================================================================
do $$
declare
  v_email text := 'you@example.com';
  v_user_id uuid;
  v_today date;
  v_day date;
begin
  select id into v_user_id from auth.users where email = v_email;

  if v_user_id is null then
    raise notice 'Seed skipped: no user registered with email %', v_email;
    return;
  end if;

  v_today := private.user_today(v_user_id);

  insert into public.tasks (user_id, title, description, emoji, color, type, days_of_week, start_date, sort_order)
  values
    (v_user_id, 'Leer 20 minutos', 'Cualquier libro cuenta', '📚', 'indigo', 'recurring', '{1,2,3,4,5,6,7}', v_today - 45, 0),
    (v_user_id, 'Gimnasio', null, '🏋️', 'orange', 'recurring', '{1,3,5}', v_today - 45, 1),
    (v_user_id, 'Tomar 2L de agua', null, '💧', 'sky', 'recurring', '{1,2,3,4,5,6,7}', v_today - 45, 2),
    (v_user_id, 'Meditar', '10 minutos en la mañana', '🧘', 'teal', 'recurring', '{1,2,3,4,5}', v_today - 30, 3);

  insert into public.tasks (user_id, title, emoji, color, type, target_date, sort_order)
  values (v_user_id, 'Pagar servicios', '🧾', 'amber', 'one_time', v_today + 2, 4);

  -- ~80% completion rate on scheduled past days (today is left for you).
  for v_day in
    select generate_series(v_today - 45, v_today - 1, interval '1 day')::date
  loop
    insert into public.task_completions (task_id, user_id, date, completed_at)
    select t.id, v_user_id, v_day, (v_day + time '20:00')::timestamptz
    from public.tasks t
    where t.user_id = v_user_id
      and private.is_task_scheduled_on(t.id, v_day)
      and random() < 0.8
    on conflict (task_id, date) do nothing;
  end loop;

  raise notice 'Seed done for %', v_email;
end;
$$;
