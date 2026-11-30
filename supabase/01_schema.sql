-- =====================================================================
-- Explotar IELTS Academy: database schema
-- Run ONCE in: Supabase Dashboard > SQL Editor > New query.
-- Run the files in order: 01_schema.sql, 02_rls.sql, 03_seed.sql
-- =====================================================================

-- ---------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------
create type public.user_role         as enum ('student', 'admin');
create type public.content_status    as enum ('draft', 'published', 'archived');
create type public.course_mode       as enum ('offline', 'online');
create type public.resource_category as enum ('reading', 'listening', 'writing', 'speaking', 'others');
create type public.difficulty_level  as enum ('beginner', 'intermediate', 'advanced');
create type public.lead_source       as enum ('contact', 'counseling');
create type public.lead_status       as enum ('new', 'contacted', 'qualified', 'enrolled', 'closed');
create type public.enrollment_status as enum ('pending', 'active', 'completed', 'cancelled');
create type public.payment_status    as enum ('unpaid', 'partial', 'paid', 'refunded');
create type public.mock_module       as enum ('listening', 'reading', 'writing', 'speaking', 'full');
create type public.question_type     as enum ('multiple_choice', 'true_false_not_given', 'short_answer');
create type public.attempt_status    as enum ('in_progress', 'submitted');

-- ---------------------------------------------------------------------
-- Helper: keep updated_at fresh
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- profiles: one row per signed-up user (id = auth.users.id)
-- ---------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  phone       text,
  avatar_url  text,
  role        public.user_role not null default 'student',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint profiles_phone_format check (phone is null or phone ~ '^\+?[0-9\s-]{8,16}$')
);

-- Create the profile automatically when someone signs up.
-- NOTE: the role is never read from user-supplied metadata, so nobody can sign up as admin.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- True when the signed-in user is an admin. Used by every admin policy.
-- security definer so the lookup itself is not blocked by RLS on profiles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

-- Only an admin (or the SQL editor / service role, where auth.uid() is null)
-- may change a role. This stops students promoting themselves.
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role is distinct from old.role
     and (select auth.uid()) is not null
     and not public.is_admin() then
    raise exception 'Only an admin can change a role' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- ---------------------------------------------------------------------
-- courses
-- ---------------------------------------------------------------------
create table public.courses (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title        text not null,
  mode         public.course_mode not null,
  city         text,                       -- null for online courses
  description  text,
  price_bdt    integer check (price_bdt is null or price_bdt >= 0),
  duration     text,
  class_count  text,
  schedule     text,
  learning     text[] not null default '{}',
  syllabus     jsonb  not null default '[]'::jsonb,   -- [{title, topics: []}]
  instructors  jsonb  not null default '[]'::jsonb,   -- [{name, role, bio}]
  faqs         jsonb  not null default '[]'::jsonb,   -- [{question, answer}]
  status       public.content_status not null default 'draft',
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint courses_offline_has_city check (mode = 'online' or city is not null)
);
-- The same slug may exist in several cities (e.g. ielts-focus in Dhaka and Sylhet).
create unique index courses_slug_city_key on public.courses (slug, coalesce(city, ''));
create index courses_status_idx on public.courses (status, sort_order);

-- ---------------------------------------------------------------------
-- batches: a scheduled run of a course
-- ---------------------------------------------------------------------
create table public.batches (
  id           uuid primary key default gen_random_uuid(),
  course_id    uuid not null references public.courses (id) on delete cascade,
  name         text not null,
  starts_on    date,
  ends_on      date,
  schedule     text,
  seats_total  integer check (seats_total is null or seats_total > 0),
  status       public.content_status not null default 'draft',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint batches_dates_ordered check (starts_on is null or ends_on is null or ends_on >= starts_on)
);
create index batches_course_idx on public.batches (course_id);
create index batches_status_start_idx on public.batches (status, starts_on);

-- ---------------------------------------------------------------------
-- resources: free learning material (matches the site's resource pages)
-- ---------------------------------------------------------------------
create table public.resources (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category      public.resource_category not null,
  title         text not null,
  description   text,
  difficulty    public.difficulty_level not null default 'beginner',
  filter_label  text,                       -- e.g. "Academic", "Task 1"
  tags          text[] not null default '{}',
  content       text[] not null default '{}',   -- practice-guide paragraphs
  pdf_url       text,
  status        public.content_status not null default 'draft',
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index resources_category_idx on public.resources (category, status, published_at desc);

-- ---------------------------------------------------------------------
-- blog_posts
-- ---------------------------------------------------------------------
create table public.blog_posts (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title            text not null,
  excerpt          text,
  content          text not null default '',          -- markdown
  cover_image_url  text,
  author_id        uuid references public.profiles (id) on delete set null,
  author_name      text,                              -- shown publicly (profiles are private)
  tags             text[] not null default '{}',
  reading_minutes  integer check (reading_minutes is null or reading_minutes > 0),
  status           public.content_status not null default 'draft',
  published_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index blog_posts_published_idx on public.blog_posts (status, published_at desc);

-- ---------------------------------------------------------------------
-- success_stories: real student results only
-- ---------------------------------------------------------------------
create table public.success_stories (
  id            uuid primary key default gen_random_uuid(),
  student_name  text not null,
  band_score    numeric(2, 1) not null
                check (band_score between 0 and 9 and mod(band_score * 2, 1) = 0),  -- whole or half bands
  test_type     text check (test_type in ('academic', 'general')),
  detail        text,
  photo_url     text,
  test_date     date,
  is_featured   boolean not null default false,
  status        public.content_status not null default 'draft',
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index success_stories_status_idx on public.success_stories (status, band_score desc);

-- ---------------------------------------------------------------------
-- reviews: added and approved by admins
-- ---------------------------------------------------------------------
create table public.reviews (
  id           uuid primary key default gen_random_uuid(),
  author_name  text not null,
  rating       smallint not null check (rating between 1 and 5),
  body         text not null,
  course_id    uuid references public.courses (id) on delete set null,
  status       public.content_status not null default 'draft',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index reviews_status_idx on public.reviews (status, created_at desc);

-- ---------------------------------------------------------------------
-- leads: contact + counseling form submissions
-- The CHECK constraints are the server-side validation, since anyone can insert.
-- ---------------------------------------------------------------------
create table public.leads (
  id             uuid primary key default gen_random_uuid(),
  source         public.lead_source not null,
  full_name      text not null check (char_length(btrim(full_name)) between 2 and 100),
  phone          text not null check (phone ~ '^\+?[0-9\s-]{8,16}$'),
  email          text check (email is null or (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  city           text check (city is null or char_length(city) <= 80),
  interested_in  text check (interested_in is null or char_length(interested_in) <= 120),
  message        text check (message is null or char_length(message) <= 2000),
  status         public.lead_status not null default 'new',
  admin_notes    text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index leads_status_idx on public.leads (status, created_at desc);

-- ---------------------------------------------------------------------
-- enrollments: a student in a batch (managed by admins)
-- ---------------------------------------------------------------------
create table public.enrollments (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles (id) on delete cascade,
  batch_id         uuid not null references public.batches (id) on delete restrict,
  status           public.enrollment_status not null default 'pending',
  payment_status   public.payment_status not null default 'unpaid',
  amount_paid_bdt  integer not null default 0 check (amount_paid_bdt >= 0),
  notes            text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (user_id, batch_id)
);
create index enrollments_user_idx  on public.enrollments (user_id);
create index enrollments_batch_idx on public.enrollments (batch_id);

-- ---------------------------------------------------------------------
-- Mock tests
-- ---------------------------------------------------------------------
create table public.mock_tests (
  id                uuid primary key default gen_random_uuid(),
  slug              text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title             text not null,
  description       text,
  module            public.mock_module not null,
  duration_minutes  integer not null check (duration_minutes > 0),
  is_free           boolean not null default true,    -- false = signed-in users only
  status            public.content_status not null default 'draft',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create table public.mock_questions (
  id         uuid primary key default gen_random_uuid(),
  test_id    uuid not null references public.mock_tests (id) on delete cascade,
  position   integer not null check (position > 0),
  type       public.question_type not null,
  context    text,                                    -- optional passage / instructions
  prompt     text not null,
  options    jsonb,                                   -- multiple choice: [{"id":"a","label":"..."}]
  created_at timestamptz not null default now(),
  unique (test_id, position)
);

-- Correct answers live in their own table that only admins can read,
-- so students can never download the answers with the questions.
create table public.mock_answer_keys (
  question_id       uuid primary key references public.mock_questions (id) on delete cascade,
  accepted_answers  text[] not null check (cardinality(accepted_answers) > 0),
  explanation       text
);

create table public.mock_attempts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  test_id       uuid not null references public.mock_tests (id) on delete cascade,
  answers       jsonb not null default '{}'::jsonb,   -- {"<question_id>": "<answer>"}
  status        public.attempt_status not null default 'in_progress',
  score         integer check (score is null or score >= 0),
  total         integer check (total is null or total >= 0),
  started_at    timestamptz not null default now(),
  submitted_at  timestamptz
);
create index mock_attempts_user_idx on public.mock_attempts (user_id, started_at desc);
create index mock_attempts_test_idx on public.mock_attempts (test_id);

-- Marks an attempt on the server, so a student cannot write their own score.
-- The app calls:  supabase.rpc('submit_mock_attempt', { p_attempt_id })
create or replace function public.submit_mock_attempt(p_attempt_id uuid)
returns public.mock_attempts
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_attempt public.mock_attempts;
  v_total   integer;
  v_score   integer;
begin
  select * into v_attempt
  from public.mock_attempts
  where id = p_attempt_id
    and user_id = (select auth.uid())
    and status = 'in_progress'
  for update;

  if not found then
    raise exception 'Attempt not found or already submitted';
  end if;

  select count(*) into v_total
  from public.mock_questions q
  where q.test_id = v_attempt.test_id;

  select count(*) into v_score
  from public.mock_questions q
  join public.mock_answer_keys k on k.question_id = q.id
  where q.test_id = v_attempt.test_id
    and exists (
      select 1
      from unnest(k.accepted_answers) as a
      where lower(btrim(a)) = lower(btrim(v_attempt.answers ->> q.id::text))
    );

  update public.mock_attempts
     set status = 'submitted',
         score = v_score,
         total = v_total,
         submitted_at = now()
   where id = v_attempt.id
   returning * into v_attempt;

  return v_attempt;
end;
$$;

-- ---------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'profiles', 'courses', 'batches', 'resources', 'blog_posts', 'success_stories',
    'reviews', 'leads', 'enrollments', 'mock_tests'
  ]
  loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      t || '_set_updated_at', t
    );
  end loop;
end;
$$;
