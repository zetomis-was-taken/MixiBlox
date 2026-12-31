create table if not exists public.storage_deletion_queue (
  id bigint generated always as identity primary key,
  bucket_id text not null,
  object_path text not null,
  created_at timestamptz not null default now()
);

alter table public.storage_deletion_queue enable row level security;

revoke all on table public.storage_deletion_queue from public, anon, authenticated;
grant select, insert, delete on table public.storage_deletion_queue to service_role;

create or replace function public.queue_user_avatars_for_deletion()
returns trigger
language plpgsql
security definer
set search_path = public, storage, pg_temp
as $$
begin
  insert into public.storage_deletion_queue (bucket_id, object_path)
  select o.bucket_id, o.name
  from storage.objects o
  where o.bucket_id = 'avatars'
    and o.name like (old.id::text || '/%');

  return old;
end;
$$;

revoke all on function public.queue_user_avatars_for_deletion() from public, anon, authenticated;

drop trigger if exists on_auth_user_deleted_queue_avatars on auth.users;

create trigger on_auth_user_deleted_queue_avatars
  before delete on auth.users
  for each row
  execute function public.queue_user_avatars_for_deletion();
