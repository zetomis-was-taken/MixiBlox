$ErrorActionPreference = "Stop"

pnpm exec supabase db reset --remote --yes --sql-paths seed.sql
