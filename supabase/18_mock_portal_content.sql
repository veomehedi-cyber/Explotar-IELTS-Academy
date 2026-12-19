-- Mock Test portal content, fully controlled from the admin panel:
-- sources/categories, practice sets with their questions, and mock tests built from sets.
-- Answers are readable by staff only; students will get questions through a checked RPC.

create table if not exists public.portal_tags (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('source', 'category')),
  name text not null check (char_length(name) between 1 and 60),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (kind, name)
);

create table if not exists public.practice_sets (
  id uuid primary key default gen_random_uuid(),
  skill text not null check (skill in ('listening', 'reading', 'writing', 'speaking')),
  part smallint not null default 1 check (part between 1 and 4),
  title text not null check (char_length(title) between 2 and 160),
  level text not null default 'medium' check (level in ('easy', 'medium', 'hard')),
  source text,
  exam_type text not null default 'academic' check (exam_type in ('academic', 'general', 'both')),
  is_premium boolean not null default false,
  status public.content_status not null default 'draft',
  instructions text,
  audio_url text,
  transcript text,
  passage text,
  prompt text,
  image_url text,
  time_limit_minutes int check (time_limit_minutes is null or time_limit_minutes between 1 and 180),
  min_words int check (min_words is null or min_words between 0 and 2000),
  word_range text,
  model_answer text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists practice_sets_skill_idx on public.practice_sets (skill, part, status);

create table if not exists public.set_questions (
  id uuid primary key default gen_random_uuid(),
  set_id uuid not null references public.practice_sets(id) on delete cascade,
  number int not null check (number between 1 and 200),
  type text not null check (type in ('blanks', 'short_answer', 'mcq_single', 'mcq_multiple', 'tfng', 'ynng',
    'matching', 'heading_matching', 'sentence_completion', 'map_labelling', 'speaking_question')),
  group_instructions text,
  prompt text not null,
  options jsonb,
  answers text[] not null default '{}',
  explanation text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists set_questions_set_idx on public.set_questions (set_id, number);

create table if not exists public.portal_mock_tests (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 160),
  slug text unique,
  mode text not null default 'full' check (mode in ('full', 'sectional')),
  skill text check (skill is null or skill in ('listening', 'reading', 'writing', 'speaking')),
  category text,
  level text not null default 'medium' check (level in ('easy', 'medium', 'hard')),
  exam_type text not null default 'academic' check (exam_type in ('academic', 'general', 'both')),
  is_premium boolean not null default false,
  max_attempts int check (max_attempts is null or max_attempts between 1 and 100),
  opens_at timestamptz,
  closes_at timestamptz,
  listening_minutes int not null default 30,
  reading_minutes int not null default 60,
  writing_minutes int not null default 60,
  speaking_minutes int not null default 15,
  audio_once boolean not null default true,
  show_answers text not null default 'after_submit' check (show_answers in ('after_submit', 'after_review', 'never')),
  description text,
  status public.content_status not null default 'draft',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.portal_mock_items (
  id uuid primary key default gen_random_uuid(),
  mock_id uuid not null references public.portal_mock_tests(id) on delete cascade,
  set_id uuid not null references public.practice_sets(id) on delete restrict,
  position int not null default 0,
  created_at timestamptz not null default now(),
  unique (mock_id, set_id)
);
create index if not exists portal_mock_items_mock_idx on public.portal_mock_items (mock_id, position);

do $$
declare t text;
begin
  foreach t in array array['portal_tags', 'practice_sets', 'set_questions', 'portal_mock_tests'] loop
    execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()', t || '_updated_at', t);
  end loop;
  foreach t in array array['portal_tags', 'practice_sets', 'set_questions', 'portal_mock_tests', 'portal_mock_items'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "admins manage %s" on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t, t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- Signed-in users may read published content lists (never the answers table directly).
create policy "signed-in read tags" on public.portal_tags for select to authenticated using (true);
create policy "signed-in read published sets" on public.practice_sets for select to authenticated using (status = 'published');
create policy "signed-in read published mocks" on public.portal_mock_tests for select to authenticated using (status = 'published');
create policy "signed-in read items of published mocks" on public.portal_mock_items for select to authenticated
  using (exists (select 1 from public.portal_mock_tests m where m.id = mock_id and m.status = 'published'));
create policy "teachers read questions" on public.set_questions for select to authenticated using ((select public.is_teacher()));

insert into public.portal_tags (kind, name, sort_order)
select * from (values
  ('source', 'Practice set', 0), ('source', 'Prediction', 1), ('source', 'Recent exams', 2), ('source', 'Premium collection', 3),
  ('category', 'Practice', 0), ('category', 'Prediction', 1), ('category', 'Recent Exam', 2), ('category', 'Other Resources', 3)
) v(kind, name, sort_order)
where not exists (select 1 from public.portal_tags);
