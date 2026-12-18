-- Admin-controlled content: course fee/discount/seats/intro video, student-submitted reviews,
-- YouTube on free resources, vocabulary flashcards, free assessment, study abroad counselling.

-- ---------------------------------------------------------------------
-- 1. Courses: discount, fee language, seats, batch size, intro video
-- ---------------------------------------------------------------------
alter table public.courses
  add column if not exists discount_fee_bdt integer check (discount_fee_bdt is null or discount_fee_bdt >= 0),
  add column if not exists discount_until   date,
  add column if not exists fee_language     text not null default 'both' check (fee_language in ('en', 'bn', 'both')),
  add column if not exists seats_left       integer check (seats_left is null or seats_left >= 0),
  add column if not exists show_seats_left  boolean not null default false,
  add column if not exists batch_size       integer check (batch_size is null or batch_size >= 0),
  add column if not exists show_batch_size  boolean not null default false,
  add column if not exists intro_video_url  text check (intro_video_url is null or intro_video_url ~ '^https://'),
  add column if not exists show_intro_video boolean not null default true;

-- ---------------------------------------------------------------------
-- 2. Reviews: students can submit; they wait as drafts until an admin publishes them
-- ---------------------------------------------------------------------
alter table public.reviews
  add column if not exists source text not null default 'admin' check (source in ('admin', 'student'));

create or replace function public.submit_review(p_name text, p_rating integer, p_body text, p_course_id uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_body text := btrim(coalesce(p_body, ''));
begin
  if char_length(v_name) < 2 or char_length(v_name) > 80 then
    raise exception 'Please enter your name.' using errcode = '22023';
  end if;
  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'Please choose a rating.' using errcode = '22023';
  end if;
  if char_length(v_body) < 10 or char_length(v_body) > 1500 then
    raise exception 'Please write 10 to 1500 characters.' using errcode = '22023';
  end if;
  -- Simple flood guard: at most 30 student reviews waiting from the last hour.
  if (select count(*) from public.reviews where source = 'student' and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'Too many reviews right now. Please try again later.' using errcode = '54000';
  end if;
  insert into public.reviews (author_name, rating, body, course_id, status, source)
  values (v_name, p_rating, v_body,
          (select c.id from public.courses c where c.id = p_course_id and c.status = 'published'),
          'draft', 'student');
end;
$$;
revoke execute on function public.submit_review(text, integer, text, uuid) from public;
grant execute on function public.submit_review(text, integer, text, uuid) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 3. Free resources: YouTube video
-- ---------------------------------------------------------------------
alter table public.resources
  add column if not exists youtube_url text check (youtube_url is null or youtube_url ~ '^https://');

-- ---------------------------------------------------------------------
-- 4. Vocabulary flashcards
-- ---------------------------------------------------------------------
create table if not exists public.vocab_words (
  id             uuid primary key default gen_random_uuid(),
  word           text not null check (char_length(word) between 1 and 80),
  part_of_speech text,
  bangla         text not null,
  example        text,
  status         public.content_status not null default 'published',
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 5. Free assessment: recommended courses and questions
--    options: [{label, points: {code: n}, summary, level, weak}]
-- ---------------------------------------------------------------------
create table if not exists public.assessment_courses (
  id         uuid primary key default gen_random_uuid(),
  code       text not null unique check (code ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title      text not null,
  href       text not null default '/courses',
  blurb      text,
  best_for   text,
  status     public.content_status not null default 'published',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.assessment_questions (
  id         uuid primary key default gen_random_uuid(),
  topic      text,
  prompt     text not null,
  options    jsonb not null default '[]'::jsonb,
  status     public.content_status not null default 'published',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 6. Study abroad counselling content
-- ---------------------------------------------------------------------
create table if not exists public.study_abroad_items (
  id         uuid primary key default gen_random_uuid(),
  section    text not null check (section in ('guideline', 'country', 'university', 'admission', 'scholarship', 'visa', 'other')),
  title      text not null,
  summary    text,
  content    text,
  image_url  text,
  link_url   text check (link_url is null or link_url ~ '^https://'),
  status     public.content_status not null default 'published',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Booking requests are saved as leads with their own source.
alter type public.lead_source add value if not exists 'study_abroad';

-- ---------------------------------------------------------------------
-- Triggers, RLS and grants for the new tables
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['vocab_words', 'assessment_courses', 'assessment_questions', 'study_abroad_items']
  loop
    execute format('drop trigger if exists %I on public.%I', t || '_updated_at', t);
    execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()', t || '_updated_at', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', 'Public reads published ' || t, t);
    execute format('create policy %I on public.%I for select to anon, authenticated using (status = ''published'')', 'Public reads published ' || t, t);
    execute format('drop policy if exists %I on public.%I', 'Admins manage ' || t, t);
    execute format('create policy %I on public.%I for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', 'Admins manage ' || t, t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------
-- Starter content (only when the tables are empty)
-- ---------------------------------------------------------------------
insert into public.vocab_words (word, part_of_speech, bangla, example, sort_order) select * from (values
  ('mitigate', 'verb', 'প্রশমিত করা, কমিয়ে আনা', 'Planting trees can mitigate the effects of air pollution.', 1),
  ('substantial', 'adjective', 'যথেষ্ট, উল্লেখযোগ্য', 'The company made a substantial profit this year.', 2),
  ('fluctuate', 'verb', 'ওঠানামা করা', 'Fuel prices fluctuate depending on the global market.', 3),
  ('contemporary', 'adjective', 'সমসাময়িক, আধুনিক', 'Contemporary art often challenges traditional ideas.', 4),
  ('inevitable', 'adjective', 'অনিবার্য', 'Some change is inevitable as technology develops.', 5),
  ('comprehensive', 'adjective', 'বিস্তৃত, সম্পূর্ণ', 'The report gives a comprehensive view of the problem.', 6),
  ('sustainable', 'adjective', 'টেকসই', 'Cities need sustainable ways to manage waste.', 7),
  ('emphasise', 'verb', 'জোর দেওয়া', 'Teachers should emphasise the importance of regular practice.', 8),
  ('alleviate', 'verb', 'লাঘব করা, উপশম করা', 'New bus routes may alleviate traffic congestion.', 9),
  ('controversial', 'adjective', 'বিতর্কিত', 'The new tax policy is highly controversial.', 10),
  ('consequence', 'noun', 'ফলাফল, পরিণতি', 'Poor diet can have serious consequences for health.', 11),
  ('advocate', 'verb', 'সমর্থন করা, পক্ষে কথা বলা', 'Many experts advocate longer breaks for young students.', 12),
  ('diminish', 'verb', 'হ্রাস পাওয়া, কমে যাওয়া', 'The value of old equipment will diminish over time.', 13),
  ('enhance', 'verb', 'উন্নত করা, বৃদ্ধি করা', 'Good lighting can enhance the quality of a workspace.', 14),
  ('crucial', 'adjective', 'অত্যন্ত গুরুত্বপূর্ণ', 'Sleep is crucial for concentration and memory.', 15),
  ('distinct', 'adjective', 'স্বতন্ত্র, আলাদা', 'The two languages have distinct sounds.', 16),
  ('phenomenon', 'noun', 'ঘটনা, প্রপঞ্চ', 'Online shopping is a relatively new phenomenon.', 17),
  ('hypothesis', 'noun', 'অনুমান, প্রকল্প', 'The scientists tested their hypothesis in the laboratory.', 18),
  ('ambiguous', 'adjective', 'দ্ব্যর্থক, অস্পষ্ট', 'The question was ambiguous, so I asked for help.', 19),
  ('conserve', 'verb', 'সংরক্ষণ করা', 'We must conserve water during the dry season.', 20),
  ('deteriorate', 'verb', 'অবনতি হওয়া, খারাপ হয়ে যাওয়া', 'Air quality can deteriorate quickly in crowded cities.', 21),
  ('feasible', 'adjective', 'সম্ভবপর, বাস্তবসম্মত', 'It is not feasible to finish the project in one week.', 22),
  ('implement', 'verb', 'বাস্তবায়ন করা', 'The school will implement the new timetable next month.', 23),
  ('incentive', 'noun', 'প্রণোদনা, উৎসাহ', 'Tax benefits are an incentive to buy electric cars.', 24),
  ('notion', 'noun', 'ধারণা', 'The notion that money brings happiness is debated.', 25),
  ('overcome', 'verb', 'অতিক্রম করা, জয় করা', 'She worked hard to overcome her fear of public speaking.', 26),
  ('prevalent', 'adjective', 'প্রচলিত, বহুল প্রচলিত', 'Smartphone use is prevalent among teenagers.', 27),
  ('reluctant', 'adjective', 'অনিচ্ছুক', 'Many people are reluctant to change their habits.', 28),
  ('scarce', 'adjective', 'দুষ্প্রাপ্য, অপ্রতুল', 'Clean water is scarce in some regions.', 29),
  ('widespread', 'adjective', 'ব্যাপক, বহুল বিস্তৃত', 'There is widespread support for the new library.', 30)
) v where not exists (select 1 from public.vocab_words);

insert into public.assessment_courses (code, title, href, blurb, best_for, sort_order) select * from (values
  ('offline-focus', 'IELTS Classroom Course (Sreemangal)', '/offline-batch', 'Structured classroom preparation covering all four IELTS modules, with regular mock tests.', 'Learners who prefer in-person classes and a steady weekly routine.', 1),
  ('online-private', 'Comprehensive IELTS Online Course', '/online/comprehensive-ielts', 'Live online classes covering all four IELTS modules, with a personalised plan and detailed feedback.', 'Learners with a high target band, a close exam date or a retake in mind.', 2),
  ('online-spoken', 'Spoken English Online Course', '/online/spoken-english', 'Live online practice to build fluency, pronunciation and speaking confidence.', 'Learners who want to speak English confidently before or alongside IELTS.', 3),
  ('online-grammar', 'শূন্য থেকে পূর্ণ — Spoken English Course', '/sreemangal/spoken-english', 'Builds English from the basics (grammar, vocabulary and speaking) before exam-focused preparation.', 'Learners who need stronger fundamentals before exam-focused preparation.', 4),
  ('online-pte', 'PTE guidance (talk to our counselor)', '/contact', 'Tell us about your PTE plans and our counselor will guide you on the best way to prepare.', 'Learners planning to take PTE instead of IELTS.', 5)
) v where not exists (select 1 from public.assessment_courses);

insert into public.assessment_questions (topic, prompt, options, sort_order) select topic, prompt, options::jsonb, sort_order from (values
  ('Your goal', 'What is your main goal right now?', '[{"label":"Study abroad with an IELTS score","points":{"offline-focus":2,"online-private":2},"summary":"Your goal is an IELTS score for study abroad.","level":null,"weak":null},{"label":"Migration or work abroad","points":{"offline-focus":2,"online-private":2},"summary":"You need an IELTS score for migration or work.","level":null,"weak":null},{"label":"Take the PTE exam instead of IELTS","points":{"online-pte":20},"summary":"You are preparing for the PTE exam.","level":null,"weak":null},{"label":"Speak English confidently","points":{"online-spoken":4},"summary":"Your main goal is confident spoken English.","level":null,"weak":null},{"label":"Fix my English grammar basics","points":{"online-grammar":4},"summary":"You want to build strong grammar basics first.","level":null,"weak":null}]', 1),
  ('Target score', 'What overall IELTS band are you aiming for?', '[{"label":"Band 6.0","points":{"offline-focus":1},"summary":null,"level":null,"weak":null},{"label":"Band 6.5 – 7.0","points":{"offline-focus":1,"online-private":1},"summary":null,"level":null,"weak":null},{"label":"Band 7.5 or higher","points":{"online-private":3},"summary":"You are aiming for a high band score.","level":null,"weak":null},{"label":"I am not sure yet","points":{"online-spoken":1,"online-grammar":1},"summary":null,"level":null,"weak":null}]', 2),
  ('Timeline', 'When do you plan to take the exam?', '[{"label":"Within 1 month","points":{"online-private":3},"summary":"Your exam is close, so focused one-to-one help pays off.","level":null,"weak":null},{"label":"In 1 – 3 months","points":{"offline-focus":2,"online-private":1},"summary":"You have a few months for a structured course.","level":null,"weak":null},{"label":"In more than 3 months","points":{"offline-focus":2,"online-grammar":1},"summary":"You have time to build skills steadily.","level":null,"weak":null},{"label":"I have not decided","points":{"online-spoken":1,"online-grammar":1},"summary":null,"level":null,"weak":null}]', 3),
  ('Current level', 'How would you describe your English today?', '[{"label":"Beginner: I understand simple sentences","points":{"online-grammar":3,"online-spoken":2},"summary":null,"level":0,"weak":null},{"label":"Intermediate: I can handle everyday conversation","points":{"offline-focus":2,"online-spoken":1},"summary":"Your English is at a good level to start IELTS training.","level":1,"weak":null},{"label":"Upper-intermediate: I can discuss many topics","points":{"offline-focus":2,"online-private":1},"summary":"You already have a solid base to build on.","level":2,"weak":null},{"label":"Advanced: I am fluent but need exam technique","points":{"online-private":2,"offline-focus":1},"summary":"You mainly need exam technique and polishing.","level":3,"weak":null}]', 4),
  ('Experience', 'Have you taken IELTS before?', '[{"label":"No, this will be my first time","points":{"offline-focus":2},"summary":"As a first-time candidate, a full structured course helps most.","level":null,"weak":null},{"label":"Yes, but my score was below my target","points":{"online-private":2,"offline-focus":1},"summary":"You have taken the test and need targeted improvement.","level":null,"weak":null},{"label":"Yes, and I was very close to my target","points":{"online-private":3},"summary":"You were close, so personal feedback can close the gap.","level":null,"weak":null}]', 5),
  ('Grammar', 'How confident are you with English grammar?', '[{"label":"Not confident, I make frequent mistakes","points":{"online-grammar":3},"summary":"Grammar is a clear area to strengthen.","level":null,"weak":"grammar"},{"label":"Somewhat confident","points":{"online-grammar":1},"summary":null,"level":null,"weak":null},{"label":"Very confident","points":{},"summary":null,"level":null,"weak":null}]', 6),
  ('Speaking', 'How confident are you when speaking English?', '[{"label":"Not confident, I hesitate a lot","points":{"online-spoken":3},"summary":"Speaking confidence needs regular live practice.","level":null,"weak":"speaking"},{"label":"Somewhat confident","points":{"online-spoken":1},"summary":null,"level":null,"weak":null},{"label":"Very confident","points":{},"summary":null,"level":null,"weak":null}]', 7),
  ('Writing', 'How confident are you with English writing, such as essays and reports?', '[{"label":"Not confident, I need a lot of feedback","points":{"online-private":2,"offline-focus":1},"summary":"Writing improves fastest with detailed personal feedback.","level":null,"weak":"writing"},{"label":"Somewhat confident","points":{"offline-focus":1},"summary":null,"level":null,"weak":null},{"label":"Very confident","points":{},"summary":null,"level":null,"weak":null}]', 8),
  ('Learning style', 'How do you prefer to learn?', '[{"label":"In a classroom with other students","points":{"offline-focus":4},"summary":"You prefer learning in a classroom.","level":null,"weak":null},{"label":"Live online classes","points":{"online-spoken":1,"online-grammar":1,"online-pte":1,"online-private":1},"summary":"You are comfortable with live online classes.","level":null,"weak":null},{"label":"One-to-one with a teacher","points":{"online-private":4},"summary":"You prefer one-to-one attention.","level":null,"weak":null}]', 9),
  ('Study time', 'How much time can you study each week outside class?', '[{"label":"Less than 5 hours","points":{"online-grammar":1,"online-spoken":1},"summary":null,"level":null,"weak":null},{"label":"5 – 10 hours","points":{"offline-focus":1},"summary":null,"level":null,"weak":null},{"label":"More than 10 hours","points":{"online-private":1,"offline-focus":1},"summary":null,"level":null,"weak":null}]', 10)
) v(topic, prompt, options, sort_order) where not exists (select 1 from public.assessment_questions);

(node:1041) [MODULE_TYPELESS_PACKAGE_JSON] Warning: Module type of file:///home/user/Explotar-IELTS-Academy/data/vocabulary.ts is not specified and it doesn't parse as CommonJS.
Reparsing as ES module because module syntax was detected. This incurs a performance overhead.
To eliminate this warning, add "type": "module" to /home/user/Explotar-IELTS-Academy/package.json.
(Use `node --trace-warnings ...` to show where the warning was created)
insert into public.study_abroad_items (section, title, summary, content, sort_order) select * from (values
  ('guideline', 'Start early: a 12-month plan', 'Most intakes need applications 8–12 months ahead. Plan your tests, documents and money step by step.',
   '<p>Begin about a year before your intended intake. In the first months, choose your subject and shortlist countries. Next, prepare for and take IELTS, then collect your academic documents.</p><ul><li>12–9 months before: research countries, universities and costs</li><li>9–6 months before: IELTS, SOP, recommendation letters</li><li>6–3 months before: apply, accept an offer, arrange funds</li><li>3–0 months before: visa, accommodation, travel</li></ul>', 1),
  ('guideline', 'Budget and proof of funds', 'Tuition, living costs and the money you must show for the visa: know the numbers before you apply.',
   '<p>Every country asks you to show that you can pay tuition and living costs. Keep bank statements, sponsor documents and income proof ready, and check the latest amount on the official visa website of your chosen country.</p>', 2),
  ('country', 'United Kingdom', '1-year master''s degrees, September and January intakes, Graduate Route work visa after study.',
   '<p>The UK is popular for short, focused degrees. Most master''s courses take one year. Many universities accept IELTS 6.0–6.5 overall for postgraduate study.</p>', 1),
  ('country', 'Canada', 'Strong work opportunities after study and a clear path for permanent residence.',
   '<p>Canada offers colleges and universities with co-op (paid work) options. Study permits usually need proof of funds and an acceptance letter from a designated institution.</p>', 2),
  ('country', 'Australia', 'High-quality universities, part-time work while studying and post-study work rights.',
   '<p>Australian universities have February and July intakes. Students need Overseas Student Health Cover and a genuine student statement for the visa.</p>', 3),
  ('country', 'USA', 'The widest choice of universities and many scholarship and assistantship options.',
   '<p>The USA has fall and spring intakes. Many graduate programs offer teaching or research assistantships that cover tuition.</p>', 4),
  ('university', 'How to choose the right university', 'Look beyond rankings: course content, total cost, location and graduate outcomes matter most.',
   '<p>Compare the modules you will study, the entry requirements, total cost (tuition + living), scholarship options and where graduates work. Our counsellors help you build a balanced shortlist of ambitious, matching and safe choices.</p>', 1),
  ('admission', 'Common admission documents', 'Academic transcripts, IELTS score, passport, SOP, CV and recommendation letters.',
   '<ul><li>SSC, HSC and bachelor''s certificates and transcripts</li><li>IELTS (or other English test) report</li><li>Valid passport</li><li>Statement of Purpose (SOP)</li><li>CV / résumé</li><li>Two recommendation letters</li></ul>', 1),
  ('scholarship', 'Finding scholarships', 'Merit scholarships, government scholarships and university fee waivers can reduce your costs a lot.',
   '<p>Apply early: many scholarships close months before the course starts. A strong IELTS score, good grades and a clear SOP improve your chances. Ask us which scholarships match your profile.</p>', 1),
  ('visa', 'Student visa process', 'Offer letter, financial documents, health check and biometrics: we guide you through each step.',
   '<p>After you accept an offer, you receive a confirmation document from the university. Then prepare your financial documents, complete the online application, give biometrics and, where needed, attend an interview. Processing times change, so always check the official government website.</p>', 1)
) v where not exists (select 1 from public.study_abroad_items);
