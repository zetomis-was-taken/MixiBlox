alter table public.challenges
  add column preview_frames jsonb not null default '[]'::jsonb;
