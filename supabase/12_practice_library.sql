-- Practice library: Cambridge IELTS practice tests (links to Engnovate) for approved students only.

-- Approved students: set by admins (Admin -> Students) or when an admission is enrolled.
alter table public.profiles add column if not exists is_approved boolean not null default false;

create or replace function public.is_approved_student()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and (p.is_approved or p.role = 'admin')
  );
$$;
revoke execute on function public.is_approved_student() from public, anon;
grant execute on function public.is_approved_student() to authenticated;

create or replace function public.admin_set_student_approval(p_user_id uuid, p_approved boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only an admin can approve students' using errcode = '42501';
  end if;
  update public.profiles set is_approved = p_approved where id = p_user_id;
end;
$$;
revoke execute on function public.admin_set_student_approval(uuid, boolean) from public, anon;
grant execute on function public.admin_set_student_approval(uuid, boolean) to authenticated;

create table if not exists public.practice_tests (
  id         uuid primary key default gen_random_uuid(),
  module     text not null check (module in ('listening', 'reading')),
  book       integer not null check (book between 1 and 99),
  test_no    integer not null check (test_no between 1 and 9),
  title      text not null,
  url        text not null check (url ~ '^https://'),
  status     public.content_status not null default 'published',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (module, book, test_no)
);
drop trigger if exists practice_tests_updated_at on public.practice_tests;
create trigger practice_tests_updated_at before update on public.practice_tests
  for each row execute function public.set_updated_at();
alter table public.practice_tests enable row level security;
drop policy if exists "Approved students read practice tests" on public.practice_tests;
create policy "Approved students read practice tests" on public.practice_tests for select to authenticated
  using (status = 'published' and (select public.is_approved_student()));
drop policy if exists "Admins manage practice tests" on public.practice_tests;
create policy "Admins manage practice tests" on public.practice_tests for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
grant select, insert, update, delete on public.practice_tests to authenticated;

create table if not exists public.practice_progress (
  user_id    uuid not null references auth.users (id) on delete cascade,
  test_id    uuid not null references public.practice_tests (id) on delete cascade,
  raw_score  integer check (raw_score is null or raw_score between 0 and 40),
  done_at    timestamptz not null default now(),
  primary key (user_id, test_id)
);
alter table public.practice_progress enable row level security;
drop policy if exists "Students manage own practice progress" on public.practice_progress;
create policy "Students manage own practice progress" on public.practice_progress for all to authenticated
  using (user_id = (select auth.uid()) and (select public.is_approved_student()))
  with check (user_id = (select auth.uid()) and (select public.is_approved_student()));
drop policy if exists "Admins read practice progress" on public.practice_progress;
create policy "Admins read practice progress" on public.practice_progress for select to authenticated
  using ((select public.is_admin()));
grant select, insert, update, delete on public.practice_progress to authenticated;

insert into public.practice_tests (module, book, test_no, title, url)
select m.module, b.book, t.test_no,
       format('Cambridge IELTS %s Academic %s Test %s', b.book, initcap(m.module), t.test_no),
       format('https://engnovate.com/ielts-%s-tests/cambridge-ielts-%s-academic-%s-test-%s/', m.module, b.book, m.module, t.test_no)
from (values ('listening'), ('reading')) m(module)
cross join generate_series(10, 21) b(book)
cross join generate_series(1, 4) t(test_no)
on conflict (module, book, test_no) do nothing;
