create or replace function public.finalize_submission_grade(
  p_submission_id uuid,
  p_status text,
  p_match_percent double precision,
  p_execution_ms int,
  p_error_message text
)
returns void
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid;
  v_challenge_id uuid;
  v_code_length int;
begin
  if p_status is null or p_status not in ('PASSED', 'FAILED', 'TIMEOUT', 'ERROR') then
    raise exception 'Invalid final submission status: %', p_status;
  end if;

  if p_status = 'PASSED' and (p_execution_ms is null or p_execution_ms < 0) then
    raise exception 'p_execution_ms must be non-null and non-negative for PASSED submissions';
  end if;

  update public.submissions
  set
    status = p_status,
    match_percent = p_match_percent,
    execution_ms = p_execution_ms,
    error_message = p_error_message
  where id = p_submission_id
    and status = 'PENDING'
  returning user_id, challenge_id, code_length
  into v_user_id, v_challenge_id, v_code_length;

  if found and p_status = 'PASSED' then
    insert into public.highscores (
      user_id,
      challenge_id,
      best_submission_id,
      best_code_length,
      best_execution_ms,
      achieved_at
    )
    values (
      v_user_id,
      v_challenge_id,
      p_submission_id,
      v_code_length,
      p_execution_ms,
      now()
    )
    on conflict (user_id, challenge_id) do update
    set
      best_submission_id = excluded.best_submission_id,
      best_code_length = excluded.best_code_length,
      best_execution_ms = excluded.best_execution_ms,
      achieved_at = now()
    where excluded.best_code_length < public.highscores.best_code_length
      or (
        excluded.best_code_length = public.highscores.best_code_length
        and excluded.best_execution_ms < public.highscores.best_execution_ms
      );
  end if;
end;
$$;

revoke all on function public.finalize_submission_grade(
  uuid,
  text,
  double precision,
  int,
  text
) from public, anon, authenticated;

grant execute on function public.finalize_submission_grade(
  uuid,
  text,
  double precision,
  int,
  text
) to service_role;
