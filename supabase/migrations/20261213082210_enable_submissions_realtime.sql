-- Add public.submissions to the supabase_realtime publication so Postgres
-- streams INSERT/UPDATE changes to subscribed clients (filtered by RLS).
alter publication supabase_realtime add table public.submissions;
