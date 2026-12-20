This is my personal notes:

1. Currently challenge doesn't include its own result frames (or checking frames?), meaning every submission has to run the challenge's reference_lua again, which is bad and unoptimized.
2. There is a potential deadlock: The judge-worker works too fast and completes the submission before client has the chance to subscribe to supabase realtime (meaning the realtime would never receives the submission update).
3. When the user go into the challenges page, the core-api returns reference_lua, meaning anyone can open dev tools and get the reference_lua code.
4. There are no rate limiting for submission (this is a heavy task so there should be a limit, I will implement this with redis).
5. there is no concurrency limit in judge-worker (this is a sub-issue create by the above).
6. verify-qstash wouldn't work if JUDGE_PUBLIC_URL is empty (on prod?).
