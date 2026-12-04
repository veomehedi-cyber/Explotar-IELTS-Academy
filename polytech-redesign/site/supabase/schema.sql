-- মিডটার্ম রেজাল্টের টেবিল। Supabase SQL Editor-এ একবার চালাতে হবে।
create table if not exists public.midterm_results (
  id bigint generated always as identity primary key,
  roll text not null,
  student_name text not null,
  technology text not null,
  semester smallint not null check (semester between 1 and 8),
  session text not null,
  subject text not null,
  marks numeric(5,2) not null check (marks >= 0),
  full_marks numeric(5,2) not null check (full_marks > 0),
  published_at timestamptz not null default now(),
  unique (roll, semester, session, subject)
);

create index if not exists midterm_results_lookup on public.midterm_results (roll, semester);

-- কেউ সরাসরি পড়তে বা লিখতে পারবে না; সাইটের সার্ভার service role key দিয়ে কাজ করে।
alter table public.midterm_results enable row level security;
