-- Two-step login for staff, and limits on the public forms.

-- 1. Once a staff member has turned on two-step login, the password alone gives no staff rights:
--    the session must also have passed the code step (aal2). Staff without it are not affected.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path to '' as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  ) and (
    coalesce((select auth.jwt()) ->> 'aal', 'aal1') = 'aal2'
    or not exists (select 1 from auth.mfa_factors f where f.user_id = (select auth.uid()) and f.status = 'verified')
  );
$$;

create or replace function public.is_teacher()
returns boolean language sql stable security definer set search_path to '' as $$
  select exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('teacher', 'admin')
  ) and (
    coalesce((select auth.jwt()) ->> 'aal', 'aal1') = 'aal2'
    or not exists (select 1 from auth.mfa_factors f where f.user_id = (select auth.uid()) and f.status = 'verified')
  );
$$;

drop function if exists public.admin_list_admins();
create function public.admin_list_admins()
returns table (id uuid, email text, full_name text, created_at timestamptz, last_sign_in_at timestamptz, two_step boolean)
language sql security definer set search_path to '' as $$
  select p.id, u.email::text, p.full_name, u.created_at, u.last_sign_in_at,
         exists (select 1 from auth.mfa_factors f where f.user_id = u.id and f.status = 'verified')
  from public.profiles p join auth.users u on u.id = p.id
  where p.role = 'admin' and public.is_admin()
  order by u.created_at;
$$;
revoke all on function public.admin_list_admins() from public, anon;
grant execute on function public.admin_list_admins() to authenticated;

-- For an admin who lost their phone: another admin switches their two-step login off.
create or replace function public.admin_reset_two_step(p_user_id uuid)
returns void language plpgsql security definer set search_path to '' as $$
begin
  if not public.is_admin() then
    raise exception 'Only an admin can do this' using errcode = '42501';
  end if;
  if p_user_id = (select auth.uid()) then
    raise exception 'Use the Security page for your own account' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles where id = p_user_id and role = 'admin') then
    raise exception 'This account is not an admin' using errcode = '22023';
  end if;
  delete from auth.mfa_factors where user_id = p_user_id;
end;
$$;
revoke all on function public.admin_reset_two_step(uuid) from public, anon;
grant execute on function public.admin_reset_two_step(uuid) to authenticated;

-- 2. Public forms: at most 5 entries an hour from one phone number and 100 an hour in total.
--    Enforced here because anyone can call the API directly, without going through the website.
create or replace function public.limit_public_form()
returns trigger language plpgsql security definer set search_path to '' as $$
declare v_phone text := right(regexp_replace(coalesce(new.phone, ''), '[^0-9]', '', 'g'), 10); v_same int; v_all int;
begin
  if public.is_admin() then return new; end if;
  execute format(
    'select count(*) filter (where right(regexp_replace(coalesce(phone, ''''), ''[^0-9]'', '''', ''g''), 10) = $1), count(*)
       from public.%I where created_at > now() - interval ''1 hour''', tg_table_name)
    into v_same, v_all using v_phone;
  if v_same >= 5 or v_all >= 100 then
    raise exception 'Too many requests right now. Please try again later.' using errcode = '54000';
  end if;
  -- A visitor cannot choose the time, or old entries would not count.
  new.created_at := now();
  return new;
end;
$$;
revoke all on function public.limit_public_form() from public, anon, authenticated;

drop trigger if exists limit_public_form on public.leads;
create trigger limit_public_form before insert on public.leads for each row execute function public.limit_public_form();
drop trigger if exists limit_public_form on public.admissions;
create trigger limit_public_form before insert on public.admissions for each row execute function public.limit_public_form();

-- Payment screenshots can be uploaded without an account: at most 100 an hour in total.
create or replace function public.payment_proof_allowed()
returns boolean language sql volatile security definer set search_path to '' as $$
  select count(*) < 100 from storage.objects
   where bucket_id = 'payment-proofs' and created_at > now() - interval '1 hour';
$$;
revoke all on function public.payment_proof_allowed() from public;
grant execute on function public.payment_proof_allowed() to anon, authenticated;

alter policy "Anyone can upload a payment proof" on storage.objects
  with check (
    bucket_id = 'payment-proofs'
    and name ~ '^proofs/[0-9a-f-]{36}\.(png|jpe?g|webp)$'
    and public.payment_proof_allowed()
  );
