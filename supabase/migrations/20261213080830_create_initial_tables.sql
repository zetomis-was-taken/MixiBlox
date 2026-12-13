create table public.profiles (
  id uuid primary key references auth.users (id),
  username text unique not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  grid_size int not null default 64,
  is_animated boolean not null default false,
  reference_lua text not null,
  preview_frames text not null,
  test_timestamps jsonb not null,
  order_index int not null
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id),
  challenge_id uuid not null references public.challenges (id),
  lua_code text not null,
  code_length int not null,
  status text not null check (status in ('PENDING', 'PASSED', 'FAILED', 'TIMEOUT', 'ERROR')),
  match_percent double precision,
  execution_ms int,
  error_message text,
  created_at timestamptz not null default now()
);

create table public.highscores (
  user_id uuid not null references public.profiles (id),
  challenge_id uuid not null references public.challenges (id),
  best_submission_id uuid references public.submissions (id),
  best_code_length int not null,
  best_execution_ms int not null,
  achieved_at timestamptz not null default now(),
  primary key (user_id, challenge_id)
);
