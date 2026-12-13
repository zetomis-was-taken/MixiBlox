-- Enable Row Level Security on all public tables
alter table public.profiles enable row level security;
alter table public.challenges enable row level security;
alter table public.submissions enable row level security;
alter table public.highscores enable row level security;

-- profiles: publicly readable; users can create and update only their own row
create policy "profiles_select_public"
  on public.profiles
  for select
  to anon, authenticated
  using (true);

create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- challenges: no client policies (contains reference_lua & test_timestamps;
-- accessed only by Core API / Judge Worker using service_role)

-- submissions: users can only read/subscribe (Realtime) to their own rows;
-- all client writes are blocked (service_role only)
create policy "submissions_select_own"
  on public.submissions
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- highscores: publicly readable for leaderboards;
-- all client writes are blocked (service_role only)
create policy "highscores_select_public"
  on public.highscores
  for select
  to anon, authenticated
  using (true);
