-- Mock test access: public tests for everyone, private tests only for students an admin grants.

alter table public.mock_tests add column if not exists visibility text not null default 'private'
  check (visibility in ('public', 'private'));
alter table public.mock_tests add column if not exists all_approved boolean not null default false;
-- Tests that were free before stay open to everyone.
update public.mock_tests set visibility = 'public' where is_free;

create table if not exists public.mock_test_access (
  user_id    uuid not null references auth.users (id) on delete cascade,
  test_id    uuid not null references public.mock_tests (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, test_id)
);
alter table public.mock_test_access enable row level security;
drop policy if exists "Admins manage mock access" on public.mock_test_access;
create policy "Admins manage mock access" on public.mock_test_access for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Students read own mock access" on public.mock_test_access;
create policy "Students read own mock access" on public.mock_test_access for select to authenticated
  using (user_id = (select auth.uid()));
grant select, insert, update, delete on public.mock_test_access to authenticated;

-- True when the signed-in user may take this test.
create or replace function public.can_take_mock(p_test_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.mock_tests t
    where t.id = p_test_id and t.status = 'published' and (
      t.visibility = 'public'
      or public.is_admin()
      or (t.all_approved and public.is_approved_student())
      or exists (select 1 from public.mock_test_access a where a.test_id = t.id and a.user_id = (select auth.uid()))
    )
  );
$$;
revoke execute on function public.can_take_mock(uuid) from public;
grant execute on function public.can_take_mock(uuid) to anon, authenticated;

-- Questions: public tests as before (free ones even without an account); private ones only with access.
drop policy if exists "Public reads questions of published tests" on public.mock_questions;
drop policy if exists "Readers with access read questions" on public.mock_questions;
create policy "Readers with access read questions" on public.mock_questions for select to anon, authenticated
  using (exists (
    select 1 from public.mock_tests t
    where t.id = mock_questions.test_id and t.status = 'published' and (
      (t.visibility = 'public' and (t.is_free or (select auth.uid()) is not null))
      or (t.visibility = 'private' and (select public.can_take_mock(t.id)))
    )
  ));

-- Starting an attempt needs access too.
drop policy if exists "Users start own attempts" on public.mock_attempts;
create policy "Users start own attempts" on public.mock_attempts for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.can_take_mock(test_id)));
