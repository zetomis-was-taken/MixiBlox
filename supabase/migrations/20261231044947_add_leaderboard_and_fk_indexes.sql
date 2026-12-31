create index if not exists idx_highscores_challenge_leaderboard
  on public.highscores (challenge_id, best_code_length, best_execution_ms, achieved_at);

create index if not exists idx_submissions_challenge_id
  on public.submissions (challenge_id);

create index if not exists idx_highscores_best_submission_id
  on public.highscores (best_submission_id);
