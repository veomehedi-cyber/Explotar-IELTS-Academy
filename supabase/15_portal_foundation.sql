-- Phase 1 of the student portal: roles, branches, plans, student access and notifications.
-- Nothing is dropped; existing rows keep working (new columns have safe defaults).

-- 1. Teacher role (a separate statement: a new enum value cannot be used in the same transaction).
alter type public.user_role add value if not exists 'teacher';

-- 2. Branches
create table if not exists public.branches (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  address text,
  phone text,
  manager text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger branches_updated_at before update on public.branches for each row execute function public.set_updated_at();
alter table public.branches enable row level security;
create policy "branches readable by signed-in users" on public.branches for select to authenticated using (true);
create policy "admins manage branches" on public.branches for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- 3. Plans
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  plan_type text not null default 'paid' check (plan_type in ('paid', 'demo')),
  duration_days int not null default 90 check (duration_days between 1 and 3650),
  price_bdt int not null default 0 check (price_bdt >= 0),
  max_mock_attempts int check (max_mock_attempts is null or max_mock_attempts >= 0),
  features jsonb not null default '{}'::jsonb,
  description text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger plans_updated_at before update on public.plans for each row execute function public.set_updated_at();
alter table public.plans enable row level security;
create policy "plans readable by signed-in users" on public.plans for select to authenticated using (true);
create policy "admins manage plans" on public.plans for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- 4. Student access fields on profiles
alter table public.profiles
  add column if not exists status text not null default 'active' check (status in ('active', 'suspended', 'expired')),
  add column if not exists access_expires_at timestamptz,
  add column if not exists student_code text unique,
  add column if not exists username text unique check (username is null or username ~ '^[a-z0-9_.]{3,30}$'),
  add column if not exists branch_id uuid references public.branches(id) on delete set null,
  add column if not exists plan_id uuid references public.plans(id) on delete set null,
  add column if not exists exam_type text not null default 'academic' check (exam_type in ('academic', 'general')),
  add column if not exists ui_scale int not null default 100 check (ui_scale between 80 and 130),
  add column if not exists guardian_phone text;

-- Short public student ID, e.g. STU_K7Q2MX9A.
create or replace function public.new_student_code()
returns text language sql volatile set search_path = '' as $$
  select 'STU_' || upper(substr(translate(encode(extensions.gen_random_bytes(9), 'base64'), '+/=0O1Il', ''), 1, 8));
$$;

create or replace function public.set_student_code()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.student_code is null then
    loop
      new.student_code := public.new_student_code();
      exit when not exists (select 1 from public.profiles where student_code = new.student_code);
    end loop;
  end if;
  return new;
end;
$$;
create trigger profiles_student_code before insert or update on public.profiles
  for each row execute function public.set_student_code();
update public.profiles set student_code = null where student_code is null; -- fires the trigger for existing rows

-- Only admins may change role, status, access, plan, branch or the student ID.
create or replace function public.protect_profile_role()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is not null and not public.is_admin() and (
       new.role is distinct from old.role
    or new.status is distinct from old.status
    or new.access_expires_at is distinct from old.access_expires_at
    or new.plan_id is distinct from old.plan_id
    or new.branch_id is distinct from old.branch_id
    or new.student_code is distinct from old.student_code
    or new.is_approved is distinct from old.is_approved
  ) then
    raise exception 'Only an admin can change this' using errcode = '42501';
  end if;
  return new;
end;
$$;

-- 5. Classes (batches) get a branch, a teacher, a mode and a meeting link.
alter table public.batches
  add column if not exists branch_id uuid references public.branches(id) on delete set null,
  add column if not exists teacher_id uuid references public.profiles(id) on delete set null,
  add column if not exists mode text not null default 'physical' check (mode in ('physical', 'online')),
  add column if not exists meeting_link text;

-- 6. Notifications (portal bell)
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null default 'info',
  title text not null,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_profile_idx on public.notifications (profile_id, created_at desc);
alter table public.notifications enable row level security;
create policy "own notifications" on public.notifications for select to authenticated using (profile_id = (select auth.uid()));
create policy "mark own notifications read" on public.notifications for update to authenticated
  using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));
create policy "admins manage notifications" on public.notifications for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- 7. Seeds
insert into public.branches (name, address, phone, sort_order)
select 'Sreemangal (main campus)', 'Ilias Complex (3rd Floor), Guho Road, Sreemangal, Moulvibazar', '01782-064876', 0
where not exists (select 1 from public.branches);
insert into public.plans (name, plan_type, duration_days, price_bdt, max_mock_attempts, description, sort_order)
select * from (values
  ('Full access', 'paid', 120, 0, null::int, 'Every practice set and mock test.', 0),
  ('Demo', 'demo', 3, 0, 1, 'Short trial: limited practice and one mock test.', 1)
) v where not exists (select 1 from public.plans);
