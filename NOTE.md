This is my personal notes:

1. There are no rate limiting for submission (this is a heavy task so there should be a limit, I will implement this with redis).
2. if a challenge ever has empty test_timestamps, totalPixels becomes 0, meaning matchPercent is NaN and 0 === 0 would mark the submission as PASSED.
3. in lua-runner, the timeout only starts after the worker sends "ready" (and refResult has no timeout at all), so if the worker hangs on startup it would just wait forever.
4. updatePassword turns every signInWithPassword error (even network error or rate limit) into 401 "Current password is incorrect", and calling signInWithPassword also leaves an extra session behind without signing out.
5. orphaned avatar files in storage: every upload-url call creates a new UUID path, so if user uploads a file and never calls confirm (or spams upload-url), those unused files stay in the avatars bucket forever.
6. DB foreign keys (profiles -> auth.users, submissions/highscores -> profiles) don't have ON DELETE CASCADE, so deleting a user will fail with FK constraint error.
7. timeout mismatch between code and spec: judge-worker uses USER_CODE_TIMEOUT_MS = 8000ms while docs/LUA_SPEC.md and lua-runtime says HARD_TIMEOUT_MS = 2000ms.
8. lua-runtime hardcodes 32x32 grid (0..31) and judge-worker ignores challenge.grid_size (only matters if I ever add non-32x32 challenges).
9. core-api/src/routes/health.ts still have checkSupabase and checkQstash helpers inside the route file instead of moving them to lib/ (AGENTS.md rule).
