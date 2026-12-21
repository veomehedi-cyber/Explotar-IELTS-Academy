-- Daily vocabulary: richer word cards and each student's flashcard progress (Leitner boxes).
alter table public.vocab_words
  add column if not exists ipa text,
  add column if not exists meaning text,
  add column if not exists topic text,
  add column if not exists level text check (level is null or level in ('easy', 'medium', 'hard'));
create unique index if not exists vocab_words_word_key on public.vocab_words (lower(word));

create table if not exists public.user_vocab (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  word_id uuid not null references public.vocab_words(id) on delete cascade,
  status text not null default 'learning' check (status in ('learning', 'known')),
  box smallint not null default 1 check (box between 1 and 6),
  next_review date not null default current_date,
  reviews int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (profile_id, word_id)
);
alter table public.user_vocab enable row level security;
grant select, insert, update, delete on public.user_vocab to authenticated;
create policy "own vocab progress" on public.user_vocab for all to authenticated
  using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));
create policy "staff read vocab progress" on public.user_vocab for select to authenticated using ((select public.is_teacher()));
update public.vocab_words set topic = 'Academic', level = 'medium' where topic is null;
