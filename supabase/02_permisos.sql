-- LOCK IN. — permisos (pegar en SQL Editor > New query > Run)
grant select, insert, update, delete on public.habits, public.habit_logs to authenticated;
revoke all on public.habits, public.habit_logs from anon;
