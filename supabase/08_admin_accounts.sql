-- Admin accounts managed from the admin panel (Admin → Admins).
-- Only a signed-in admin can call these. They run as SECURITY DEFINER so the site
-- needs no service-role key.

create extension if not exists pgcrypto with schema extensions;

-- Create a new admin login (email + password), or promote an existing account.
create or replace function public.admin_create_admin(p_email text, p_password text, p_full_name text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(trim(p_email));
  v_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Only an admin can add admins' using errcode = '42501';
  end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Enter a valid email address' using errcode = '22023';
  end if;

  select id into v_id from auth.users where lower(email) = v_email;

  if v_id is null then
    if p_password is null or length(p_password) < 8 then
      raise exception 'Password must be at least 8 characters' using errcode = '22023';
    end if;
    v_id := gen_random_uuid();
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
      extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('full_name', coalesce(nullif(trim(p_full_name), ''), 'Admin')),
      now(), now(), '', '', '', ''
    );
    insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (v_id::text, v_id, jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true), 'email', now(), now(), now());
  end if;

  update public.profiles set role = 'admin' where id = v_id;
  return v_id;
end;
$$;

-- Remove admin rights (the account stays as a normal student account).
create or replace function public.admin_revoke_admin(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only an admin can remove admins' using errcode = '42501';
  end if;
  if p_user_id = (select auth.uid()) then
    raise exception 'You cannot remove your own admin access' using errcode = '22023';
  end if;
  if (select count(*) from public.profiles where role = 'admin') <= 1 then
    raise exception 'At least one admin must remain' using errcode = '22023';
  end if;
  update public.profiles set role = 'student' where id = p_user_id;
end;
$$;

-- List admins with their login email.
create or replace function public.admin_list_admins()
returns table (id uuid, email text, full_name text, created_at timestamptz, last_sign_in_at timestamptz)
language sql
security definer
set search_path = ''
as $$
  select p.id, u.email::text, p.full_name, u.created_at, u.last_sign_in_at
  from public.profiles p join auth.users u on u.id = p.id
  where p.role = 'admin' and public.is_admin()
  order by u.created_at;
$$;

revoke execute on function public.admin_create_admin(text, text, text) from public, anon;
revoke execute on function public.admin_revoke_admin(uuid) from public, anon;
revoke execute on function public.admin_list_admins() from public, anon;
grant execute on function public.admin_create_admin(text, text, text) to authenticated;
grant execute on function public.admin_revoke_admin(uuid) to authenticated;
grant execute on function public.admin_list_admins() to authenticated;
