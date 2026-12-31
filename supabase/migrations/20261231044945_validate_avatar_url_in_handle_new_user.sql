create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_raw_username text;
  v_base_username text;
  v_avatar_url text;
  v_id_hex text;
begin
  v_raw_username := coalesce(
    nullif(trim(new.raw_user_meta_data->>'username'), ''),
    nullif(trim(new.raw_user_meta_data->>'user_name'), ''),
    nullif(trim(split_part(coalesce(new.email, ''), '@', 1)), ''),
    'user'
  );

  v_base_username := regexp_replace(v_raw_username, '[^a-zA-Z0-9_]+', '_', 'g');
  v_base_username := regexp_replace(v_base_username, '_+', '_', 'g');
  v_base_username := trim(both '_' from v_base_username);
  v_base_username := left(v_base_username, 24);

  if length(v_base_username) < 3 then
    v_base_username := 'user';
  end if;

  v_avatar_url := coalesce(
    nullif(trim(new.raw_user_meta_data->>'avatar_url'), ''),
    nullif(trim(new.raw_user_meta_data->>'picture'), '')
  );

  if v_avatar_url is not null
    and (length(v_avatar_url) > 2048 or v_avatar_url !~* '^https?://')
  then
    v_avatar_url := null;
  end if;

  insert into public.profiles (id, username, avatar_url)
  values (new.id, v_base_username, v_avatar_url)
  on conflict (lower(username)) do nothing;

  if not found then
    v_id_hex := replace(new.id::text, '-', '');

    insert into public.profiles (id, username, avatar_url)
    values (
      new.id,
      left(v_base_username, 15) || '_' || substr(v_id_hex, 1, 8),
      v_avatar_url
    )
    on conflict (lower(username)) do nothing;

    if not found then
      insert into public.profiles (id, username, avatar_url)
      values (
        new.id,
        'u_' || substr(v_id_hex, 1, 22),
        v_avatar_url
      );
    end if;
  end if;

  return new;
end;
$$;
