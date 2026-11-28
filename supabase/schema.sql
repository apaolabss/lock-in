-- LOCK IN. — base de datos
-- Pega todo este archivo en Supabase > SQL Editor > New query y toca "Run".
-- Se puede ejecutar más de una vez sin romper nada.

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  icon text not null default 'star',
  metric_unit text,              -- ej. 'h', 'min', 'págs' (opcional)
  metric_goal numeric,           -- si el valor llega a esta meta, el hábito se marca solo
  sort_order int not null default 0,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  habit_id uuid not null references public.habits(id) on delete cascade,
  date date not null,
  done boolean not null default false,
  value numeric check (value is null or value >= 0),
  note text check (note is null or char_length(note) <= 2000),
  updated_at timestamptz not null default now(),
  unique (habit_id, date)        -- un solo registro por hábito y día: nada se duplica
);

create index if not exists habit_logs_user_date on public.habit_logs (user_id, date);

-- Seguridad: cada persona solo puede ver y cambiar sus propias filas.
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;

drop policy if exists "habits: solo dueña" on public.habits;
create policy "habits: solo dueña" on public.habits
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "logs: solo dueña" on public.habit_logs;
create policy "logs: solo dueña" on public.habit_logs
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.habits h where h.id = habit_id and h.user_id = (select auth.uid()))
  );

-- Permisos: solo una persona con sesión iniciada puede usar las tablas
-- (y las reglas de arriba limitan a sus propias filas). Sin sesión, nada.
grant select, insert, update, delete on public.habits, public.habit_logs to authenticated;
revoke all on public.habits, public.habit_logs from anon;
