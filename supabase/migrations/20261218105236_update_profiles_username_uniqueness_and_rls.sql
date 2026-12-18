alter table public.profiles
  drop constraint if exists profiles_username_key;

create unique index profiles_username_lower_key
  on public.profiles (lower(username));

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_base_username text;
  v_avatar_url text;
begin
  v_base_username := coalesce(
    nullif(trim(new.raw_user_meta_data->>'username'), ''),
    nullif(trim(new.raw_user_meta_data->>'user_name'), ''),
    nullif(trim(split_part(coalesce(new.email, ''), '@', 1)), ''),
    'user'
  );

  v_avatar_url := coalesce(
    nullif(trim(new.raw_user_meta_data->>'avatar_url'), ''),
    nullif(trim(new.raw_user_meta_data->>'picture'), '')
  );

  insert into public.profiles (id, username, avatar_url)
  values (new.id, v_base_username, v_avatar_url)
  on conflict (lower(username)) do nothing;

  if not found then
    insert into public.profiles (id, username, avatar_url)
    values (
      new.id,
      v_base_username || '_' || substr(replace(new.id::text, '-', ''), 1, 8),
      v_avatar_url
    );
  end if;

  return new;
end;
$$;

drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
