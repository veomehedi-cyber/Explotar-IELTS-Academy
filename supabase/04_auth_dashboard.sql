-- =====================================================================
-- Explotar IELTS Academy: auth + student dashboard
-- Run AFTER 01_schema.sql, 02_rls.sql (and 03_seed.sql).
-- Safe to run more than once.
--
-- Adds:
--   1. profiles: email, target_band, exam_date columns
--   2. Profile auto-create trigger (email/password AND Google sign-ups),
--      plus email sync when a user changes their email, plus a backfill
--   3. class_sessions: the scheduled classes of a batch ("upcoming classes")
--   4. RLS so enrolled students can see their own batch, course and classes
--   5. student_course_progress view (classes held / total, per enrollment)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Extra profile fields
-- ---------------------------------------------------------------------
alter table public.profiles add column if not exists email       text;
alter table public.profiles add column if not exists target_band numeric(2, 1);
alter table public.profiles add column if not exists exam_date   date;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'profiles_target_band_range') then
    alter table public.profiles
      add constraint profiles_target_band_range
      check (target_band is null or (target_band between 0 and 9 and mod(target_band * 2, 1) = 0));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'profiles_full_name_length') then
    alter table public.profiles
      add constraint profiles_full_name_length
      check (full_name is null or char_length(full_name) <= 100);
  end if;
end;
$$;

-- Students may edit these columns of their own row (the row itself is limited by RLS).
-- `email` is NOT granted: it is copied from auth.users by the triggers below.
grant update (full_name, phone, avatar_url, target_band, exam_date) on public.profiles to authenticated;

-- ---------------------------------------------------------------------
-- 2. Profile auto-create trigger
--    Email/password sign-up sends   { full_name }               in raw_user_meta_data.
--    Google sends                   { full_name, name, avatar_url, picture, email }.
--    The role is NEVER read from metadata, so nobody can sign up as admin.
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    nullif(left(btrim(coalesce(
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(new.email, '@', 1)
    )), 100), ''),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep profiles.email in step when a user confirms a new email address.
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

revoke execute on function public.handle_new_user()          from public, anon, authenticated;
revoke execute on function public.handle_user_email_change() from public, anon, authenticated;

-- Backfill: users who signed up before this trigger existed, and missing emails.
insert into public.profiles (id, email, full_name, avatar_url)
select u.id,
       u.email,
       coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', split_part(u.email, '@', 1)),
       coalesce(u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture')
from auth.users u
on conflict (id) do nothing;

update public.profiles p
   set email = u.email
  from auth.users u
 where u.id = p.id and p.email is distinct from u.email;

-- ---------------------------------------------------------------------
-- 3. class_sessions: each scheduled class of a batch
-- ---------------------------------------------------------------------
create table if not exists public.class_sessions (
  id           uuid primary key default gen_random_uuid(),
  batch_id     uuid not null references public.batches (id) on delete cascade,
  title        text not null check (char_length(title) between 2 and 160),
  topic        text,
  starts_at    timestamptz not null,
  ends_at      timestamptz,
  location     text,                    -- room / branch for offline classes
  meeting_url  text,                    -- Zoom / Meet link for online classes
  is_cancelled boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint class_sessions_time_ordered check (ends_at is null or ends_at > starts_at),
  constraint class_sessions_meeting_url check (meeting_url is null or meeting_url ~* '^https://')
);
create index if not exists class_sessions_batch_time_idx on public.class_sessions (batch_id, starts_at);

drop trigger if exists class_sessions_set_updated_at on public.class_sessions;
create trigger class_sessions_set_updated_at
  before update on public.class_sessions
  for each row execute function public.set_updated_at();

alter table public.class_sessions enable row level security;
revoke all on public.class_sessions from anon, authenticated;
grant select, insert, update, delete on public.class_sessions to authenticated;  -- writes: admin only (policy)

-- ---------------------------------------------------------------------
-- 4. RLS
-- ---------------------------------------------------------------------
-- True when the signed-in user has an active/completed enrollment in the batch.
-- security definer so the lookup is not itself filtered by RLS on enrollments.
create or replace function public.is_enrolled_in_batch(p_batch_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.enrollments e
    where e.batch_id = p_batch_id
      and e.user_id = (select auth.uid())
      and e.status in ('active', 'completed')
  );
$$;
revoke execute on function public.is_enrolled_in_batch(uuid) from public, anon, authenticated;
grant execute on function public.is_enrolled_in_batch(uuid) to authenticated;

drop policy if exists "Admins manage class_sessions" on public.class_sessions;
create policy "Admins manage class_sessions"
  on public.class_sessions for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "Enrolled students read their classes" on public.class_sessions;
create policy "Enrolled students read their classes"
  on public.class_sessions for select to authenticated
  using (public.is_enrolled_in_batch(batch_id));

-- A student keeps seeing their own batch and course even after it is archived/unpublished.
-- These checks go through security definer helpers: a plain subquery would make the
-- batches <-> courses policies reference each other and Postgres would report
-- "infinite recursion detected in policy".
create or replace function public.has_enrollment_in_batch(p_batch_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.enrollments e
                 where e.batch_id = p_batch_id and e.user_id = (select auth.uid()));
$$;

create or replace function public.has_enrollment_in_course(p_course_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.enrollments e
                 join public.batches b on b.id = e.batch_id
                 where b.course_id = p_course_id and e.user_id = (select auth.uid()));
$$;

revoke execute on function public.has_enrollment_in_batch(uuid)  from public, anon, authenticated;
revoke execute on function public.has_enrollment_in_course(uuid) from public, anon, authenticated;
grant execute on function public.has_enrollment_in_batch(uuid)  to authenticated;
grant execute on function public.has_enrollment_in_course(uuid) to authenticated;

drop policy if exists "Students read batches they are enrolled in" on public.batches;
create policy "Students read batches they are enrolled in"
  on public.batches for select to authenticated
  using (public.has_enrollment_in_batch(id));

drop policy if exists "Students read courses they are enrolled in" on public.courses;
create policy "Students read courses they are enrolled in"
  on public.courses for select to authenticated
  using (public.has_enrollment_in_course(id));

-- ---------------------------------------------------------------------
-- 5. Progress per enrollment = classes already held / all non-cancelled classes
--    security_invoker: the view runs with the caller's RLS, so students see only their own.
-- ---------------------------------------------------------------------
create or replace view public.student_course_progress
with (security_invoker = true) as
select
  e.id        as enrollment_id,
  e.user_id,
  e.batch_id,
  count(s.id) filter (where not s.is_cancelled)                                         as total_classes,
  count(s.id) filter (where not s.is_cancelled and coalesce(s.ends_at, s.starts_at) <= now()) as completed_classes,
  case
    when count(s.id) filter (where not s.is_cancelled) = 0 then 0
    else round(100.0 * count(s.id) filter (where not s.is_cancelled and coalesce(s.ends_at, s.starts_at) <= now())
                     / count(s.id) filter (where not s.is_cancelled))::int
  end         as percent
from public.enrollments e
left join public.class_sessions s on s.batch_id = e.batch_id
group by e.id, e.user_id, e.batch_id;

revoke all on public.student_course_progress from anon, authenticated;
grant select on public.student_course_progress to authenticated;
