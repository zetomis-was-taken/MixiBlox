This is my personal notes:

1. Currently challenge doesn't include its own result frames (or checking frames?), meaning every submission has to run the challenge's reference_lua again, which is bad and unoptimized.
2. There is a potential deadlock: The judge-worker works too fast and completes the submission before client has the chance to subscribe to supabase realtime (meaning the realtime would never receives the submission update).
3. When the user go into the challenges page, the core-api returns reference_lua, meaning anyone can open dev tools and get the reference_lua code.
4. There are no rate limiting for submission (this is a heavy task so there should be a limit, I will implement this with redis).
5. there is no concurrency limit in judge-worker (this is a sub-issue create by the above).
6. verify-qstash wouldn't work if JUDGE_PUBLIC_URL is empty (on prod?).
7. race condition in markSubmissionError: it updates status to ERROR without checking if status is still PENDING, so in dev if the 12s fetch timeout hits right after judge-worker finishes, it would overwrite PASSED/FAILED back to ERROR.
8. submissions can get stuck in PENDING forever on prod if judge-worker crashes or QStash runs out of retries, because there is no failureCallback / DLQ handler to mark it as ERROR.
9. if a challenge ever has empty test_timestamps, totalPixels becomes 0, meaning matchPercent is NaN and 0 === 0 would mark the submission as PASSED.
10. in lua-runner, the timeout only starts after the worker sends "ready" (and refResult has no timeout at all), so if the worker hangs on startup it would just wait forever.
11. handle_new_user() trigger can create invalid usernames: it takes email prefix or OAuth user_name directly without stripping invalid chars (like ., -, +) or checking the 3-24 length limit (and the fallback with _ + 8 uuid chars can go over 24 chars, plus the second insert has no on conflict).
12. updatePassword turns every signInWithPassword error (even network error or rate limit) into 401 "Current password is incorrect", and calling signInWithPassword also leaves an extra session behind without signing out.
13. orphaned avatar files in storage: every upload-url call creates a new UUID path, so if user uploads a file and never calls confirm (or spams upload-url), those unused files stay in the avatars bucket forever.
14. DB foreign keys (profiles -> auth.users, submissions/highscores -> profiles) don't have ON DELETE CASCADE, so deleting a user will fail with FK constraint error.
15. timeout mismatch between code and spec: judge-worker uses USER_CODE_TIMEOUT_MS = 8000ms while docs/LUA_SPEC.md and lua-runtime says HARD_TIMEOUT_MS = 2000ms.
16. lua-runtime hardcodes 64x64 grid (0..63) and judge-worker ignores challenge.grid_size (only matters if I ever add non-64x64 challenges).
17. docker-compose.yml doesn't mount ./packages, so changing packages/shared or packages/lua-runtime won't update inside dev containers until I rebuild the image.
18. core-api/src/routes/health.ts still have checkSupabase and checkQstash helpers inside the route file instead of moving them to lib/ (AGENTS.md rule).
