-- =====================================================================
-- Explotar IELTS Academy: Row Level Security + grants
-- Run AFTER 01_schema.sql.
--
-- Two layers protect the Data API:
--   1. GRANTs   decide which roles can reach a table at all.
--   2. POLICIES decide which rows those roles can see or change.
-- Both are set here, so the result is the same on old and new Supabase projects.
--
-- Roles:  anon = not signed in,  authenticated = signed in,
--         admin = a signed-in user whose profiles.role = 'admin'.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Turn RLS on for every table (no policy = no access)
-- ---------------------------------------------------------------------
alter table public.profiles         enable row level security;
alter table public.courses          enable row level security;
alter table public.batches          enable row level security;
alter table public.resources        enable row level security;
alter table public.blog_posts       enable row level security;
alter table public.success_stories  enable row level security;
alter table public.reviews          enable row level security;
alter table public.leads            enable row level security;
alter table public.enrollments      enable row level security;
alter table public.mock_tests       enable row level security;
alter table public.mock_questions   enable row level security;
alter table public.mock_answer_keys enable row level security;
alter table public.mock_attempts    enable row level security;

-- ---------------------------------------------------------------------
-- 2. Grants: start from zero, then give back the minimum
-- ---------------------------------------------------------------------
revoke all on
  public.profiles, public.courses, public.batches, public.resources, public.blog_posts,
  public.success_stories, public.reviews, public.leads, public.enrollments,
  public.mock_tests, public.mock_questions, public.mock_answer_keys, public.mock_attempts
from anon, authenticated;

-- Public content: everyone may read (policies limit this to published rows).
grant select on
  public.courses, public.batches, public.resources, public.blog_posts,
  public.success_stories, public.reviews, public.mock_tests, public.mock_questions
to anon, authenticated;

-- Admin writes go through the signed-in role; the policies below allow admins only.
grant insert, update, delete on
  public.courses, public.batches, public.resources, public.blog_posts,
  public.success_stories, public.reviews, public.mock_tests, public.mock_questions
to authenticated;

-- Admin-only tables.
grant select, insert, update, delete on public.mock_answer_keys to authenticated;
grant select, insert, update, delete on public.enrollments      to authenticated;  -- students: own rows, read only (policy)

-- leads: anyone can submit a form; only admins can read or manage.
grant insert on public.leads to anon, authenticated;
grant select, update, delete on public.leads to authenticated;

-- profiles: a user reads their own row and edits only these columns.
grant select on public.profiles to authenticated;
grant update (full_name, phone, avatar_url, role) on public.profiles to authenticated;  -- role changes are blocked for non-admins by a trigger
grant insert, delete on public.profiles to authenticated;                              -- admin only (policy)

-- mock_attempts: students create and edit their own answers; the score is written
-- only by submit_mock_attempt(), so it cannot be faked.
grant select, delete on public.mock_attempts to authenticated;
grant insert (test_id, user_id, answers) on public.mock_attempts to authenticated;
grant update (answers) on public.mock_attempts to authenticated;

-- Functions: grant EXECUTE explicitly.
-- (Supabase can auto-grant EXECUTE straight to anon/authenticated, which "from public" alone
--  does not remove, so the roles are named explicitly.)
revoke execute on function public.is_admin() from public, anon, authenticated;
revoke execute on function public.submit_mock_attempt(uuid) from public, anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.submit_mock_attempt(uuid) to authenticated;

-- Trigger functions run from their triggers and must not be callable through the API.
revoke execute on function public.handle_new_user()       from public, anon, authenticated;
revoke execute on function public.protect_profile_role()  from public, anon, authenticated;
revoke execute on function public.set_updated_at()        from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. Admins can do everything on every table
--    (one "for all" policy per table; combined with the public-read policies below)
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'profiles', 'courses', 'batches', 'resources', 'blog_posts', 'success_stories',
    'reviews', 'leads', 'enrollments', 'mock_tests', 'mock_questions', 'mock_answer_keys'
  ]
  loop
    execute format(
      'create policy %I on public.%I for all to authenticated
         using ((select public.is_admin())) with check ((select public.is_admin()))',
      'Admins manage ' || t, t
    );
  end loop;
end;
$$;

-- Admins can also see every attempt (for reports), but cannot rewrite them.
create policy "Admins read all attempts"
  on public.mock_attempts for select to authenticated
  using ((select public.is_admin()));

-- ---------------------------------------------------------------------
-- 4. Public can read PUBLISHED content
-- ---------------------------------------------------------------------
create policy "Public reads published courses"
  on public.courses for select to anon, authenticated
  using (status = 'published');

create policy "Public reads published batches"
  on public.batches for select to anon, authenticated
  using (
    status = 'published'
    and exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
  );

create policy "Public reads published resources"
  on public.resources for select to anon, authenticated
  using (status = 'published' and (published_at is null or published_at <= now()));

create policy "Public reads published blog posts"
  on public.blog_posts for select to anon, authenticated
  using (status = 'published' and (published_at is null or published_at <= now()));

create policy "Public reads published success stories"
  on public.success_stories for select to anon, authenticated
  using (status = 'published');

create policy "Public reads published reviews"
  on public.reviews for select to anon, authenticated
  using (status = 'published');

create policy "Public reads published mock tests"
  on public.mock_tests for select to anon, authenticated
  using (status = 'published');

-- Questions: only for published tests. Tests marked is_free = false need a signed-in user.
-- (Answers are NOT in this table, see mock_answer_keys.)
create policy "Public reads questions of published tests"
  on public.mock_questions for select to anon, authenticated
  using (
    exists (
      select 1 from public.mock_tests t
      where t.id = test_id
        and t.status = 'published'
        and (t.is_free or (select auth.uid()) is not null)
    )
  );

-- ---------------------------------------------------------------------
-- 5. leads: anyone can submit, nobody but admins can read
--    Visitors cannot set a status or admin notes: new leads must be 'new'.
-- ---------------------------------------------------------------------
create policy "Anyone can submit a lead"
  on public.leads for insert to anon, authenticated
  with check (status = 'new' and admin_notes is null);

-- ---------------------------------------------------------------------
-- 6. profiles: users read and edit only their own row
-- ---------------------------------------------------------------------
create policy "Users read own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

create policy "Users update own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- 7. enrollments: students can see their own (admins manage them)
-- ---------------------------------------------------------------------
create policy "Users read own enrollments"
  on public.enrollments for select to authenticated
  using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- 8. mock_attempts: users read and write only their own
-- ---------------------------------------------------------------------
create policy "Users read own attempts"
  on public.mock_attempts for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users start own attempts"
  on public.mock_attempts for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.mock_tests t where t.id = test_id and t.status = 'published')
  );

create policy "Users edit own unsubmitted attempts"
  on public.mock_attempts for update to authenticated
  using (user_id = (select auth.uid()) and status = 'in_progress')
  with check (user_id = (select auth.uid()) and status = 'in_progress');

create policy "Users delete own unsubmitted attempts"
  on public.mock_attempts for delete to authenticated
  using (user_id = (select auth.uid()) and status = 'in_progress');
