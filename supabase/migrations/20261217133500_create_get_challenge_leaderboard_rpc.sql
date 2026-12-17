create or replace function public.get_challenge_leaderboard(
  p_challenge_id uuid,
  p_sort_by text default 'codeLength',
  p_order text default 'asc',
  p_limit int default 10,
  p_offset int default 0
)
returns table (
  rank int,
  user_id uuid,
  username text,
  avatar_url text,
  best_code_length int,
  best_execution_ms int,
  achieved_at timestamptz,
  total_count int
)
language sql
stable
set search_path = public
as $$
  with ranked as (
    select
      row_number() over (
        order by
          h.best_code_length asc,
          h.best_execution_ms asc,
          h.achieved_at asc
      )::int as rank,
      h.user_id,
      p.username,
      p.avatar_url,
      h.best_code_length,
      h.best_execution_ms,
      h.achieved_at,
      count(*) over ()::int as total_count
    from public.highscores h
    join public.profiles p on p.id = h.user_id
    where h.challenge_id = p_challenge_id
  )
  select
    r.rank,
    r.user_id,
    r.username,
    r.avatar_url,
    r.best_code_length,
    r.best_execution_ms,
    r.achieved_at,
    r.total_count
  from ranked r
  order by
    case when p_sort_by = 'codeLength' and p_order = 'asc' then r.best_code_length end asc,
    case when p_sort_by = 'codeLength' and p_order = 'desc' then r.best_code_length end desc,
    case when p_sort_by = 'executionMs' and p_order = 'asc' then r.best_execution_ms end asc,
    case when p_sort_by = 'executionMs' and p_order = 'desc' then r.best_execution_ms end desc,
    case when p_sort_by = 'achievedAt' and p_order = 'asc' then r.achieved_at end asc,
    case when p_sort_by = 'achievedAt' and p_order = 'desc' then r.achieved_at end desc,
    case when p_sort_by = 'username' and p_order = 'asc' then r.username end asc,
    case when p_sort_by = 'username' and p_order = 'desc' then r.username end desc,
    r.best_code_length asc,
    r.best_execution_ms asc,
    r.achieved_at asc
  limit p_limit
  offset p_offset;
$$;

revoke all on function public.get_challenge_leaderboard(
  uuid,
  text,
  text,
  int,
  int
) from public, anon, authenticated;

grant execute on function public.get_challenge_leaderboard(
  uuid,
  text,
  text,
  int,
  int
) to service_role;
