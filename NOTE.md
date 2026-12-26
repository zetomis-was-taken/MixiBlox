This is my personal notes:

1. Currently challenge doesn't include its own result frames (or checking frames?), meaning every submission has to run the challenge's reference_lua again, which is bad and unoptimized.
2. Realtime subscription timing gap: judge-worker can finish a submission before the client subscribes to supabase realtime, though it no longer deadlocks because useSubmissionRealtime falls back to polling every 1500ms while status is PENDING.
3. When the user go into the challenges page, the core-api returns reference_lua, meaning anyone can open dev tools and get the reference_lua code.
4. There are no rate limiting for submission (this is a heavy task so there should be a limit, I will implement this with redis).
5. there is no concurrency limit in judge-worker (this is a sub-issue create by the above).
6. if JUDGE_PUBLIC_URL is empty/unset (on prod?), verify-qstash passes url as undefined, which does not fail—it silently skips URL (`sub`) verification, accepting valid QStash signatures issued for other endpoints of the same account.
7. race condition in markSubmissionError: it updates status to ERROR without checking if status is still PENDING, so in dev if the 12s fetch timeout hits right after judge-worker finishes, it would overwrite PASSED/FAILED back to ERROR.
8. submissions can get stuck in PENDING forever on prod if judge-worker crashes or QStash runs out of retries, because there is no failureCallback / DLQ handler to mark it as ERROR.
9. if a challenge ever has empty test_timestamps, totalPixels becomes 0, meaning matchPercent is NaN and 0 === 0 would mark the submission as PASSED.
10. in lua-runner, the timeout only starts after the worker sends "ready" (and refResult has no timeout at all), so if the worker hangs on startup it would just wait forever.
11. updatePassword turns every signInWithPassword error (even network error or rate limit) into 401 "Current password is incorrect", and calling signInWithPassword also leaves an extra session behind without signing out.
12. orphaned avatar files in storage: every upload-url call creates a new UUID path, so if user uploads a file and never calls confirm (or spams upload-url), those unused files stay in the avatars bucket forever.
13. DB foreign keys (profiles -> auth.users, submissions/highscores -> profiles) don't have ON DELETE CASCADE, so deleting a user will fail with FK constraint error.
14. timeout mismatch between code and spec: judge-worker uses USER_CODE_TIMEOUT_MS = 8000ms while docs/LUA_SPEC.md and lua-runtime says HARD_TIMEOUT_MS = 2000ms.
15. lua-runtime hardcodes 32x32 grid (0..31) and judge-worker ignores challenge.grid_size (only matters if I ever add non-32x32 challenges).
16. core-api/src/routes/health.ts still have checkSupabase and checkQstash helpers inside the route file instead of moving them to lib/ (AGENTS.md rule).
