-- =========================================================
-- TIMEFLOW PRO — ESQUEMA COMPLETO DE BASE DE DATOS (Supabase / PostgreSQL)
-- Ejecutar en el SQL Editor de tu proyecto Supabase, de arriba a abajo.
-- =========================================================

-- ---------------------------------------------------------
-- EXTENSIONES
-- ---------------------------------------------------------
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------
-- TIPOS ENUMERADOS
-- ---------------------------------------------------------
do $$ begin
  create type project_status as enum ('activo', 'pausado', 'finalizado');
exception when duplicate_object then null; end $$;

do $$ begin
  create type app_theme as enum ('light', 'dark', 'system');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------
-- TABLA: profiles
-- Espejo de auth.users, ampliable con datos de perfil.
-- ---------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  nombre text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------
-- TABLA: projects
-- ---------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 120),
  descripcion text,
  color text not null default '#6E56CF' check (color ~* '^#[0-9A-Fa-f]{6}$'),
  icono text not null default 'folder',
  cliente text,
  presupuesto numeric(12,2) check (presupuesto is null or presupuesto >= 0),
  estado project_status not null default 'activo',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_user_id on public.projects(user_id);
create index if not exists idx_projects_estado on public.projects(user_id, estado);

-- ---------------------------------------------------------
-- TABLA: time_sessions
-- ---------------------------------------------------------
create table if not exists public.time_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  start_time timestamptz not null,
  end_time timestamptz,
  duration_minutes integer check (duration_minutes is null or duration_minutes >= 0),
  notes text,
  is_running boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_end_after_start check (end_time is null or end_time >= start_time)
);

create index if not exists idx_sessions_user_id on public.time_sessions(user_id);
create index if not exists idx_sessions_project_id on public.time_sessions(project_id);
create index if not exists idx_sessions_start_time on public.time_sessions(user_id, start_time desc);
create unique index if not exists uq_one_running_session_per_user
  on public.time_sessions(user_id)
  where is_running = true;

-- ---------------------------------------------------------
-- TABLA: tags
-- ---------------------------------------------------------
create table if not exists public.tags (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 40),
  color text not null default '#94A3B8' check (color ~* '^#[0-9A-Fa-f]{6}$'),
  created_at timestamptz not null default now(),
  unique (user_id, nombre)
);

create index if not exists idx_tags_user_id on public.tags(user_id);

-- ---------------------------------------------------------
-- TABLA: session_tags (relación N:M)
-- ---------------------------------------------------------
create table if not exists public.session_tags (
  session_id uuid not null references public.time_sessions(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (session_id, tag_id)
);

create index if not exists idx_session_tags_tag_id on public.session_tags(tag_id);

-- ---------------------------------------------------------
-- TABLA: goals
-- ---------------------------------------------------------
create table if not exists public.goals (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  weekly_goal_minutes integer not null default 0 check (weekly_goal_minutes >= 0),
  monthly_goal_minutes integer not null default 0 check (monthly_goal_minutes >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------
-- TABLA: settings
-- ---------------------------------------------------------
create table if not exists public.settings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  theme app_theme not null default 'dark',
  timezone text not null default 'Europe/Madrid',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================================================
-- TRIGGERS
-- =========================================================

-- updated_at automático
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists trg_sessions_updated_at on public.time_sessions;
create trigger trg_sessions_updated_at before update on public.time_sessions
  for each row execute function public.set_updated_at();

drop trigger if exists trg_goals_updated_at on public.goals;
create trigger trg_goals_updated_at before update on public.goals
  for each row execute function public.set_updated_at();

drop trigger if exists trg_settings_updated_at on public.settings;
create trigger trg_settings_updated_at before update on public.settings
  for each row execute function public.set_updated_at();

-- Calcular duration_minutes automáticamente al cerrar una sesión
create or replace function public.calculate_session_duration()
returns trigger as $$
begin
  if new.end_time is not null then
    new.duration_minutes := round(extract(epoch from (new.end_time - new.start_time)) / 60);
    new.is_running := false;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_session_duration on public.time_sessions;
create trigger trg_session_duration before insert or update on public.time_sessions
  for each row execute function public.calculate_session_duration();

-- Crear profile, goals y settings automáticamente al registrarse un usuario
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, nombre)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'nombre', split_part(new.email, '@', 1)));

  insert into public.goals (user_id, weekly_goal_minutes, monthly_goal_minutes)
  values (new.id, 600, 2400);

  insert into public.settings (user_id, theme, timezone)
  values (new.id, 'dark', 'Europe/Madrid');

  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists trg_on_auth_user_created on auth.users;
create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.time_sessions enable row level security;
alter table public.tags enable row level security;
alter table public.session_tags enable row level security;
alter table public.goals enable row level security;
alter table public.settings enable row level security;

-- profiles: el usuario solo ve y edita su propio perfil
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- projects: CRUD limitado al propietario
drop policy if exists "projects_select_own" on public.projects;
create policy "projects_select_own" on public.projects
  for select using (auth.uid() = user_id);

drop policy if exists "projects_insert_own" on public.projects;
create policy "projects_insert_own" on public.projects
  for insert with check (auth.uid() = user_id);

drop policy if exists "projects_update_own" on public.projects;
create policy "projects_update_own" on public.projects
  for update using (auth.uid() = user_id);

drop policy if exists "projects_delete_own" on public.projects;
create policy "projects_delete_own" on public.projects
  for delete using (auth.uid() = user_id);

-- time_sessions: CRUD limitado al propietario
drop policy if exists "sessions_select_own" on public.time_sessions;
create policy "sessions_select_own" on public.time_sessions
  for select using (auth.uid() = user_id);

drop policy if exists "sessions_insert_own" on public.time_sessions;
create policy "sessions_insert_own" on public.time_sessions
  for insert with check (auth.uid() = user_id);

drop policy if exists "sessions_update_own" on public.time_sessions;
create policy "sessions_update_own" on public.time_sessions
  for update using (auth.uid() = user_id);

drop policy if exists "sessions_delete_own" on public.time_sessions;
create policy "sessions_delete_own" on public.time_sessions
  for delete using (auth.uid() = user_id);

-- tags: CRUD limitado al propietario
drop policy if exists "tags_select_own" on public.tags;
create policy "tags_select_own" on public.tags
  for select using (auth.uid() = user_id);

drop policy if exists "tags_insert_own" on public.tags;
create policy "tags_insert_own" on public.tags
  for insert with check (auth.uid() = user_id);

drop policy if exists "tags_update_own" on public.tags;
create policy "tags_update_own" on public.tags
  for update using (auth.uid() = user_id);

drop policy if exists "tags_delete_own" on public.tags;
create policy "tags_delete_own" on public.tags
  for delete using (auth.uid() = user_id);

-- session_tags: visible/editable si la sesión pertenece al usuario
drop policy if exists "session_tags_select_own" on public.session_tags;
create policy "session_tags_select_own" on public.session_tags
  for select using (
    exists (select 1 from public.time_sessions s where s.id = session_id and s.user_id = auth.uid())
  );

drop policy if exists "session_tags_insert_own" on public.session_tags;
create policy "session_tags_insert_own" on public.session_tags
  for insert with check (
    exists (select 1 from public.time_sessions s where s.id = session_id and s.user_id = auth.uid())
    and exists (select 1 from public.tags t where t.id = tag_id and t.user_id = auth.uid())
  );

drop policy if exists "session_tags_delete_own" on public.session_tags;
create policy "session_tags_delete_own" on public.session_tags
  for delete using (
    exists (select 1 from public.time_sessions s where s.id = session_id and s.user_id = auth.uid())
  );

-- goals: CRUD limitado al propietario
drop policy if exists "goals_select_own" on public.goals;
create policy "goals_select_own" on public.goals
  for select using (auth.uid() = user_id);

drop policy if exists "goals_insert_own" on public.goals;
create policy "goals_insert_own" on public.goals
  for insert with check (auth.uid() = user_id);

drop policy if exists "goals_update_own" on public.goals;
create policy "goals_update_own" on public.goals
  for update using (auth.uid() = user_id);

-- settings: CRUD limitado al propietario
drop policy if exists "settings_select_own" on public.settings;
create policy "settings_select_own" on public.settings
  for select using (auth.uid() = user_id);

drop policy if exists "settings_insert_own" on public.settings;
create policy "settings_insert_own" on public.settings
  for insert with check (auth.uid() = user_id);

drop policy if exists "settings_update_own" on public.settings;
create policy "settings_update_own" on public.settings
  for update using (auth.uid() = user_id);

-- =========================================================
-- VISTAS DE APOYO PARA ESTADÍSTICAS
-- =========================================================
create or replace view public.v_session_minutes as
select
  s.id,
  s.user_id,
  s.project_id,
  p.nombre as project_nombre,
  p.color as project_color,
  s.start_time,
  s.end_time,
  coalesce(s.duration_minutes, 0) as duration_minutes,
  date(s.start_time) as session_date
from public.time_sessions s
join public.projects p on p.id = s.project_id
where s.end_time is not null;

alter view public.v_session_minutes set (security_invoker = on);

-- =========================================================
-- FIN DEL ESQUEMA
-- =========================================================
