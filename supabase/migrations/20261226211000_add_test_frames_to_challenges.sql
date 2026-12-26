alter table public.challenges
  add column test_frames jsonb not null default '[]'::jsonb;
