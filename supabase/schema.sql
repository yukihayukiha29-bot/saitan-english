-- ============================================================================
-- SAITAN English — Supabase schema
-- Run in: Supabase Dashboard → SQL Editor → New query → paste → Run
-- ============================================================================

-- Extensions -----------------------------------------------------------------
create extension if not exists "uuid-ossp";

-- Enums ----------------------------------------------------------------------
do $$ begin
  create type english_level as enum ('beginner', 'elementary', 'intermediate', 'advanced');
exception when duplicate_object then null; end $$;

do $$ begin
  create type learning_goal as enum ('travel', 'business', 'exam', 'daily', 'moving', 'fun');
exception when duplicate_object then null; end $$;

do $$ begin
  create type scenario_category as enum ('daily_life', 'business', 'social');
exception when duplicate_object then null; end $$;

-- ============================================================================
-- profiles  (maps to brief "Users": id, email, name, level, xp, streak, created_at)
-- One row per authenticated user. id == auth.users.id
-- ============================================================================
create table if not exists public.profiles (
  id                uuid primary key references auth.users (id) on delete cascade,
  email             text,
  name              text,
  avatar_url        text,
  level             english_level not null default 'beginner',
  goal              learning_goal,
  xp                integer not null default 0,
  streak            integer not null default 0,
  longest_streak    integer not null default 0,
  last_active_date  date,
  total_minutes     integer not null default 0,
  onboarded         boolean not null default false,
  created_at        timestamptz not null default now()
);

-- ============================================================================
-- scenarios  (brief: id, title, category, difficulty)
-- ============================================================================
create table if not exists public.scenarios (
  id              uuid primary key default uuid_generate_v4(),
  slug            text unique not null,
  title           text not null,
  title_ja        text,
  category        scenario_category not null,
  difficulty      english_level not null default 'beginner',
  description     text,
  emoji           text default '💬',
  duration_min    integer not null default 5,
  system_prompt   text,
  sort_order      integer not null default 0,
  created_at      timestamptz not null default now()
);

-- ============================================================================
-- conversations  (brief: id, user_id, scenario_id, score, feedback, created_at)
-- ============================================================================
create table if not exists public.conversations (
  id                 uuid primary key default uuid_generate_v4(),
  user_id            uuid not null references public.profiles (id) on delete cascade,
  scenario_id        uuid references public.scenarios (id) on delete set null,
  transcript         jsonb not null default '[]'::jsonb,  -- [{role, content, translation?}]
  score              integer,                              -- overall 0..100
  fluency_score      integer,
  pronunciation_score integer,
  grammar_score      integer,
  vocabulary         jsonb default '[]'::jsonb,            -- [{word, meaning}]
  corrections        jsonb default '[]'::jsonb,            -- [{original, corrected, note}]
  feedback           text,
  xp_earned          integer not null default 0,
  duration_sec       integer not null default 0,
  created_at         timestamptz not null default now()
);

create index if not exists conversations_user_idx on public.conversations (user_id, created_at desc);
create index if not exists scenarios_category_idx on public.scenarios (category, sort_order);

-- ============================================================================
-- Auto-create a profile row when a new auth user signs up
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- Streak + XP updater. Call after a finished conversation.
-- Handles "same day = keep streak", "yesterday = +1", "gap = reset to 1".
-- ============================================================================
create or replace function public.apply_session_result(
  p_xp integer,
  p_minutes integer
)
returns public.profiles
language plpgsql
security definer set search_path = public
as $$
declare
  me public.profiles;
  new_streak integer;
begin
  select * into me from public.profiles where id = auth.uid();
  if not found then raise exception 'profile not found'; end if;

  if me.last_active_date is null then
    new_streak := 1;
  elsif me.last_active_date = current_date then
    new_streak := greatest(me.streak, 1);
  elsif me.last_active_date = current_date - 1 then
    new_streak := me.streak + 1;
  else
    new_streak := 1;
  end if;

  update public.profiles
  set xp = xp + greatest(p_xp, 0),
      total_minutes = total_minutes + greatest(p_minutes, 0),
      streak = new_streak,
      longest_streak = greatest(longest_streak, new_streak),
      last_active_date = current_date
  where id = auth.uid()
  returning * into me;

  return me;
end;
$$;

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table public.profiles      enable row level security;
alter table public.scenarios     enable row level security;
alter table public.conversations enable row level security;

-- profiles: owner can read/update own row
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

-- scenarios: readable by any authenticated user
drop policy if exists "scenarios_read_all" on public.scenarios;
create policy "scenarios_read_all" on public.scenarios
  for select using (auth.role() = 'authenticated');

-- conversations: owner-scoped CRUD
drop policy if exists "conversations_select_own" on public.conversations;
create policy "conversations_select_own" on public.conversations
  for select using (auth.uid() = user_id);

drop policy if exists "conversations_insert_own" on public.conversations;
create policy "conversations_insert_own" on public.conversations
  for insert with check (auth.uid() = user_id);

drop policy if exists "conversations_update_own" on public.conversations;
create policy "conversations_update_own" on public.conversations
  for update using (auth.uid() = user_id);
