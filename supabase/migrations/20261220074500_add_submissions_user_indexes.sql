create index if not exists submissions_user_created_at_idx
  on public.submissions (user_id, created_at desc);

create index if not exists submissions_user_challenge_created_at_idx
  on public.submissions (user_id, challenge_id, created_at desc);
