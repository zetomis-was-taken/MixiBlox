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
  on conflict (username) do nothing;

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

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
