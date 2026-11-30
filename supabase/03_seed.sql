-- =====================================================================
-- Explotar IELTS Academy: sample data
-- Run AFTER 01_schema.sql and 02_rls.sql.
-- Safe to run in the SQL editor (it runs with full privileges, so RLS does not apply).
--
-- Courses, resources and blog posts mirror what the website already shows.
-- Success stories and reviews are inserted as DRAFT placeholders on purpose:
-- publish only real student results and real reviews.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Courses
-- ---------------------------------------------------------------------
insert into public.courses
  (slug, title, mode, city, description, price_bdt, duration, class_count, schedule, learning, syllabus, instructors, faqs, status, sort_order)
values
  ('ielts-focus', 'IELTS Focus', 'offline', 'dhaka',
   'A guided preparation program with focused lessons, practice and feedback.',
   15000, '10 Weeks', '40 Classes', 'Weekend and weekday options',
   array['Understand the exam format and scoring criteria','Build effective skills and test strategies','Practice with guided tasks and feedback','Track progress through mock tests'],
   '[{"title":"Module 1: IELTS foundations","topics":["Test format and band descriptors","Study plan and diagnostic assessment"]},
     {"title":"Module 2: Listening & Reading","topics":["Question types and strategies","Timed practice and error review"]},
     {"title":"Module 3: Writing","topics":["Task 1 structure and analysis","Task 2 planning, coherence and feedback"]},
     {"title":"Module 4: Speaking & mock tests","topics":["Fluency, vocabulary and pronunciation","Full mock test and performance review"]}]'::jsonb,
   '[{"name":"Explotar IELTS Faculty","role":"IELTS Instructor","bio":"Experienced instructors guide learners through structured lessons, practice and feedback."}]'::jsonb,
   '[{"question":"How do I enroll?","answer":"Contact our team using the Enroll Now button and we will guide you through registration and payment."},
     {"question":"Is a placement test required?","answer":"A short assessment may be recommended so our team can guide you to the right level."},
     {"question":"Will I receive study materials?","answer":"Course materials and practice guidance are provided according to the selected batch."}]'::jsonb,
   'published', 10),
  ('ielts-focus', 'IELTS Focus', 'offline', 'chittagong',
   'A guided preparation program with focused lessons, practice and feedback.',
   15000, '10 Weeks', '40 Classes', 'Weekend and weekday options',
   array['Understand the exam format and scoring criteria','Build effective skills and test strategies','Practice with guided tasks and feedback','Track progress through mock tests'],
   '[]'::jsonb, '[]'::jsonb, '[]'::jsonb, 'published', 11),
  ('ielts-focus', 'IELTS Focus', 'offline', 'sylhet',
   'A guided preparation program with focused lessons, practice and feedback.',
   12000, '10 Weeks', '40 Classes', 'Weekend and weekday options',
   array['Understand the exam format and scoring criteria','Build effective skills and test strategies','Practice with guided tasks and feedback','Track progress through mock tests'],
   '[]'::jsonb, '[]'::jsonb, '[]'::jsonb, 'published', 12),
  ('online-private-batch', 'Online Private Batch', 'online', null,
   'One-to-one live sessions with a personalised plan and detailed feedback.',
   18000, 'Flexible', 'One-to-one sessions', 'Personalized schedule',
   array['A study plan built around your target band','Detailed feedback on Writing and Speaking','Flexible timing to fit your routine'],
   '[]'::jsonb, '[]'::jsonb, '[]'::jsonb, 'published', 20),
  ('online-pte', 'Online PTE', 'online', null,
   'Focused online preparation for the PTE Academic exam format and scoring.',
   10000, '6 Weeks', '24 Classes', 'Live online schedule',
   array['PTE task types and scoring','Timed practice with feedback'],
   '[]'::jsonb, '[]'::jsonb, '[]'::jsonb, 'published', 21),
  ('online-spoken', 'Online Spoken English', 'online', null,
   'Live online practice to build fluency, pronunciation and speaking confidence.',
   6000, '6 Weeks', '24 Classes', 'Live online schedule',
   array['Everyday and academic speaking practice','Pronunciation and fluency coaching'],
   '[]'::jsonb, '[]'::jsonb, '[]'::jsonb, 'published', 22),
  ('online-grammar', 'Online Grammar', 'online', null,
   'A clear, step-by-step grammar course that builds accuracy for speaking and writing.',
   5000, '4 Weeks', '16 Classes', 'Live online schedule',
   array['Core grammar structures','Common mistakes and how to fix them'],
   '[]'::jsonb, '[]'::jsonb, '[]'::jsonb, 'published', 23);

-- ---------------------------------------------------------------------
-- Batches (dates are relative to today, so they are always upcoming)
-- ---------------------------------------------------------------------
insert into public.batches (course_id, name, starts_on, ends_on, schedule, seats_total, status)
select c.id, b.name, current_date + b.start_offset, current_date + b.start_offset + b.length_days, b.schedule, b.seats, 'published'
from (values
  ('ielts-focus',          'dhaka',      'Dhaka Weekend Batch',        14, 70, 'Sat & Mon, 6:00 PM',     25),
  ('ielts-focus',          'dhaka',      'Dhaka Weekday Batch',        28, 70, 'Sun, Tue & Thu, 7:00 PM', 25),
  ('ielts-focus',          'chittagong', 'Chittagong Batch',           21, 70, 'Fri & Sat, 5:00 PM',     20),
  ('ielts-focus',          'sylhet',     'Sylhet Batch',               21, 70, 'Fri & Sat, 4:00 PM',     20),
  ('online-private-batch', null,         'Private Batch (rolling)',     7, 56, 'Personalized schedule',   1),
  ('online-pte',           null,         'PTE Online Batch',           10, 42, 'Mon & Wed, 8:00 PM',     15),
  ('online-spoken',        null,         'Spoken English Online Batch', 10, 42, 'Tue & Thu, 8:00 PM',    15)
) as b(slug, city, name, start_offset, length_days, schedule, seats)
join public.courses c on c.slug = b.slug and coalesce(c.city, '') = coalesce(b.city, '');

-- ---------------------------------------------------------------------
-- Resources (same content as the site's free-resource pages)
-- ---------------------------------------------------------------------
insert into public.resources
  (slug, category, title, description, difficulty, filter_label, tags, content, pdf_url, status, published_at)
values
  ('academic-reading-skimming', 'reading', 'Academic Reading: Skimming Practice',
   'Build speed by identifying the main idea and structure of a passage.', 'beginner', 'Academic',
   array['Academic','Skimming'],
   array['Read the passage title and first sentence of each paragraph.','Notice repeated ideas, names, dates and contrast words.','Answer the main-idea questions without translating every word.'],
   '/resources/sample-reading.pdf', 'published', '2026-11-20'),
  ('general-reading-scanning', 'reading', 'General Training: Scanning',
   'Practice locating names, dates and specific details quickly.', 'intermediate', 'General',
   array['General','Scanning'],
   array['Read each question and underline its key words.','Scan for matching names, dates or synonyms.','Check the surrounding sentence before selecting an answer.'],
   '/resources/sample-reading.pdf', 'published', '2026-11-18'),
  ('listening-map-labeling', 'listening', 'Map Labelling Practice',
   'Learn to follow directions and identify locations in a map task.', 'intermediate', 'Map',
   array['Map','Practice'],
   array['Study the map legend and starting point first.','Listen for direction phrases and landmarks.','Use the time before the audio to predict likely answers.'],
   '/resources/sample-listening.pdf', 'published', '2026-11-16'),
  ('writing-task-1-chart', 'writing', 'Academic Writing Task 1: Charts',
   'A practical structure for describing trends and comparisons.', 'intermediate', 'Task 1',
   array['Academic','Task 1'],
   array['Write a clear overview of the main trends.','Group related figures instead of listing every number.','Use accurate comparisons and a range of data vocabulary.'],
   '/resources/sample-writing.pdf', 'published', '2026-11-14'),
  ('writing-task-2-opinion', 'writing', 'Writing Task 2: Opinion Essay',
   'Plan and develop a clear position with supporting reasons.', 'advanced', 'Task 2',
   array['Academic','Task 2'],
   array['Decide your position before drafting.','Give each body paragraph one main claim and explanation.','Use examples that directly support your argument.'],
   '/resources/sample-writing.pdf', 'published', '2026-11-12'),
  ('speaking-part-2-cue-card', 'speaking', 'Speaking Part 2: Cue Card Framework',
   'Organize a fluent two-minute response with useful prompts.', 'beginner', 'Part 2',
   array['Part 2','Cue Card'],
   array['Use the preparation minute to note keywords.','Organize your answer around when, where, who and why.','Add a short personal detail to develop the story naturally.'],
   '/resources/sample-speaking.pdf', 'published', '2026-11-10'),
  ('ielts-vocabulary-pack', 'others', 'IELTS Vocabulary Starter Pack',
   'Topic-based vocabulary and review activities for daily practice.', 'beginner', 'Vocabulary',
   array['Vocabulary','Study'],
   array['Learn words in phrases, not as isolated translations.','Write one original example for each new expression.','Review the words after one day and one week.'],
   '/resources/sample-vocabulary.pdf', 'published', '2026-11-08'),
  ('upcoming-listening-section-3', 'listening', 'Listening Section 3: Academic Discussions',
   'DRAFT example: not visible to the public until published.', 'advanced', 'Section 3',
   array['Section 3'],
   array['Placeholder content.'],
   null, 'draft', null);

-- ---------------------------------------------------------------------
-- Blog posts
-- ---------------------------------------------------------------------
insert into public.blog_posts
  (slug, title, excerpt, content, author_name, tags, reading_minutes, status, published_at)
values
  ('ielts-study-routine', 'How to Build a Consistent IELTS Study Routine',
   'A realistic weekly routine that balances all four skills.',
   E'Consistency is more useful than occasional long study sessions. Set a small daily target for each skill.\n\nRotate focused practice with review. Keep an error log and revisit recurring mistakes each week.\n\nTake a timed practice test periodically and adjust your routine based on the results.',
   'Explotar IELTS Team', array['Study Tips','IELTS'], 5, 'published', '2026-11-22'),
  ('common-writing-mistakes', 'Common IELTS Writing Mistakes to Avoid',
   'Simple ways to improve clarity, structure and task response.',
   E'Answer every part of the prompt and keep your position clear.\n\nUse paragraphs to organize ideas, not to make the essay look longer.\n\nCheck grammar and spelling after confirming that your ideas address the task.',
   'Explotar IELTS Team', array['Writing','Tips'], 4, 'published', '2026-11-19');

-- ---------------------------------------------------------------------
-- Success stories and reviews: DRAFT placeholders (replace with real ones, then publish)
-- ---------------------------------------------------------------------
insert into public.success_stories (student_name, band_score, test_type, detail, status, sort_order)
values
  ('Sample Student A', 8.0, 'academic', 'Overall IELTS · Academic', 'draft', 1),
  ('Sample Student B', 7.5, 'academic', 'Overall IELTS · Academic', 'draft', 2),
  ('Sample Student C', 7.0, 'general',  'Overall IELTS · General Training', 'draft', 3);

insert into public.reviews (author_name, rating, body, status)
values
  ('Sample Student A', 5, 'Placeholder review. Replace with a real student review before publishing.', 'draft'),
  ('Sample Student B', 5, 'Placeholder review. Replace with a real student review before publishing.', 'draft');

-- ---------------------------------------------------------------------
-- A free sample mock test (original passage, 5 questions) with its answer keys
-- ---------------------------------------------------------------------
with t as (
  insert into public.mock_tests (slug, title, description, module, duration_minutes, is_free, status)
  values ('reading-mini-test-1', 'Reading Mini Test 1',
          'A short 5-question reading practice test with one passage.', 'reading', 10, true, 'published')
  returning id
),
q as (
  insert into public.mock_questions (test_id, position, type, context, prompt, options)
  select t.id, v.position, v.type::public.question_type, v.context, v.prompt, v.options::jsonb
  from t, (values
    (1, 'multiple_choice',
     'Urban beekeeping has grown quickly in many cities over the past decade. Rooftop hives are now common on office buildings, hotels and apartment blocks. Supporters say the hives help pollination in city parks and gardens, and that the honey is a local product with a small transport footprint. Critics point out that wild bees, which are already struggling to find food in cities, may have to compete with large numbers of honeybees. Scientists agree that more research is needed before cities encourage new hives on a large scale.',
     'What do critics say about urban beekeeping?',
     '[{"id":"a","label":"It makes honey too expensive"},{"id":"b","label":"It may harm wild bees"},{"id":"c","label":"It reduces pollination"},{"id":"d","label":"It is not allowed on rooftops"}]'),
    (2, 'multiple_choice', null,
     'According to supporters, what is one benefit of city honey?',
     '[{"id":"a","label":"It is cheaper than other honey"},{"id":"b","label":"It tastes sweeter"},{"id":"c","label":"It is produced locally"},{"id":"d","label":"It lasts longer"}]'),
    (3, 'true_false_not_given', null,
     'Rooftop hives are only found on hotels.', null),
    (4, 'true_false_not_given', null,
     'Scientists believe more research is needed.', null),
    (5, 'short_answer', null,
     'Which type of bee may have to compete for food in cities? (one word)', null)
  ) as v(position, type, context, prompt, options)
  returning id, position
)
insert into public.mock_answer_keys (question_id, accepted_answers, explanation)
select q.id, k.answers, k.explanation
from q
join (values
  (1, array['b'],                'Critics say honeybees may compete with wild bees.'),
  (2, array['c'],                'Supporters call the honey a local product.'),
  (3, array['false'],            'The passage lists offices, hotels and apartment blocks.'),
  (4, array['true'],             'The last sentence says more research is needed.'),
  (5, array['wild','wild bees'], 'Wild bees already struggle to find food in cities.')
) as k(position, answers, explanation) on k.position = q.position;

-- ---------------------------------------------------------------------
-- Make yourself an admin (run AFTER you have signed up once on the site):
--
--   update public.profiles
--      set role = 'admin'
--    where id = (select id from auth.users where email = 'YOUR_EMAIL@example.com');
-- ---------------------------------------------------------------------
