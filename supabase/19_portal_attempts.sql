-- Mock Test portal: students take practice sets and mock tests.
-- Answers are marked on the server; correct answers never reach the browser before submitting.

create table if not exists public.portal_attempts (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('mock', 'practice')),
  mock_id uuid references public.portal_mock_tests(id) on delete cascade,
  set_id uuid references public.practice_sets(id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress', 'submitted')),
  answers jsonb not null default '{}'::jsonb,   -- question id -> answer (text or array of option ids)
  writing jsonb not null default '{}'::jsonb,   -- set id -> essay text
  results jsonb,                                -- question id -> true/false, after marking
  listening_correct int, listening_total int,
  reading_correct int, reading_total int,
  listening_band numeric(2,1), reading_band numeric(2,1),
  writing_band numeric(2,1), speaking_band numeric(2,1), overall_band numeric(2,1),
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  check ((kind = 'mock' and mock_id is not null) or (kind = 'practice' and set_id is not null))
);
create index if not exists portal_attempts_profile_idx on public.portal_attempts (profile_id, started_at desc);
alter table public.portal_attempts enable row level security;
grant select on public.portal_attempts to authenticated;
create policy "own attempts" on public.portal_attempts for select to authenticated using (profile_id = (select auth.uid()));
create policy "staff read attempts" on public.portal_attempts for select to authenticated using ((select public.is_teacher()));
create policy "admins manage attempts" on public.portal_attempts for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
grant insert, update, delete on public.portal_attempts to authenticated;

-- May the signed-in user use the portal content (published, plan, premium)?
create or replace function public.portal_can_open(p_premium boolean)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p left join public.plans pl on pl.id = p.plan_id
    where p.id = (select auth.uid())
      and (p.role in ('admin', 'teacher')
        or (p.status = 'active' and (p.access_expires_at is null or p.access_expires_at > now())
            and (not p_premium or coalesce(pl.plan_type, '') = 'paid')))
  );
$$;

-- One set with its questions, without answers.
create or replace function public.portal_set_json(p_set_id uuid)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', s.id, 'skill', s.skill, 'part', s.part, 'title', s.title, 'level', s.level, 'source', s.source,
    'instructions', s.instructions, 'audio_url', s.audio_url, 'transcript', s.transcript, 'passage', s.passage,
    'prompt', s.prompt, 'image_url', s.image_url, 'time_limit_minutes', s.time_limit_minutes,
    'min_words', s.min_words, 'word_range', s.word_range,
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object('id', q.id, 'number', q.number, 'type', q.type,
        'group_instructions', q.group_instructions, 'prompt', q.prompt, 'options', q.options) order by q.number)
      from public.set_questions q where q.set_id = s.id), '[]'::jsonb)
  ) from public.practice_sets s where s.id = p_set_id;
$$;

-- Start (or resume) an attempt. Returns the attempt id.
create or replace function public.portal_start(p_kind text, p_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_id uuid;
  v_premium boolean;
  v_max int;
  v_used int;
  m record;
begin
  if v_uid is null then raise exception 'Please sign in.' using errcode = '42501'; end if;
  if p_kind = 'mock' then
    select * into m from public.portal_mock_tests where id = p_id and status = 'published';
    if not found then raise exception 'This mock test is not available.'; end if;
    if m.opens_at is not null and m.opens_at > now() then raise exception 'This mock test opens on %.', to_char(m.opens_at at time zone 'Asia/Dhaka', 'DD Mon YYYY, HH12:MI AM'); end if;
    if m.closes_at is not null and m.closes_at < now() then raise exception 'This mock test has closed.'; end if;
    v_premium := m.is_premium; v_max := m.max_attempts;
  elsif p_kind = 'practice' then
    select is_premium into v_premium from public.practice_sets where id = p_id and status = 'published';
    if not found then raise exception 'This practice set is not available.'; end if;
  else
    raise exception 'Unknown attempt type.';
  end if;
  if not public.portal_can_open(v_premium) then
    raise exception 'Your plan does not include this. Please contact the academy.' using errcode = '42501';
  end if;

  select id into v_id from public.portal_attempts
   where profile_id = v_uid and status = 'in_progress'
     and ((p_kind = 'mock' and mock_id = p_id) or (p_kind = 'practice' and set_id = p_id))
   order by started_at desc limit 1;
  if v_id is not null then return v_id; end if;

  if v_max is not null then
    select count(*) into v_used from public.portal_attempts where profile_id = v_uid and mock_id = p_id and status = 'submitted';
    if v_used >= v_max then raise exception 'You have used all % attempts for this mock test.', v_max; end if;
  end if;

  insert into public.portal_attempts (profile_id, kind, mock_id, set_id)
  values (v_uid, p_kind, case when p_kind = 'mock' then p_id end, case when p_kind = 'practice' then p_id end)
  returning id into v_id;
  return v_id;
end;
$$;

-- Everything the player needs for an attempt (no correct answers).
create or replace function public.portal_attempt_paper(p_attempt uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare a record; m record; v_sets jsonb;
begin
  select * into a from public.portal_attempts where id = p_attempt and profile_id = (select auth.uid());
  if not found then raise exception 'Attempt not found.' using errcode = '42501'; end if;
  if a.kind = 'mock' then
    select * into m from public.portal_mock_tests where id = a.mock_id;
    select coalesce(jsonb_agg(public.portal_set_json(i.set_id) order by
      array_position(array['listening','reading','writing','speaking'], s.skill), i.position), '[]'::jsonb)
      into v_sets
      from public.portal_mock_items i join public.practice_sets s on s.id = i.set_id where i.mock_id = a.mock_id;
    return jsonb_build_object('attempt', jsonb_build_object('id', a.id, 'kind', a.kind, 'status', a.status, 'started_at', a.started_at,
        'answers', a.answers, 'writing', a.writing),
      'mock', jsonb_build_object('id', m.id, 'title', m.title, 'mode', m.mode, 'audio_once', m.audio_once,
        'minutes', jsonb_build_object('listening', m.listening_minutes, 'reading', m.reading_minutes, 'writing', m.writing_minutes, 'speaking', m.speaking_minutes)),
      'sets', v_sets);
  end if;
  return jsonb_build_object('attempt', jsonb_build_object('id', a.id, 'kind', a.kind, 'status', a.status, 'started_at', a.started_at,
      'answers', a.answers, 'writing', a.writing),
    'mock', null, 'sets', jsonb_build_array(public.portal_set_json(a.set_id)));
end;
$$;

-- Autosave while the attempt is open.
create or replace function public.portal_save(p_attempt uuid, p_answers jsonb, p_writing jsonb)
returns void language sql security definer set search_path = '' as $$
  update public.portal_attempts
     set answers = coalesce(p_answers, answers), writing = coalesce(p_writing, writing)
   where id = p_attempt and profile_id = (select auth.uid()) and status = 'in_progress'
     and pg_column_size(p_answers) < 200000 and pg_column_size(p_writing) < 200000;
$$;

-- Normalises a typed answer: lower case, single spaces, no final full stop.
create or replace function public.portal_norm(t text)
returns text language sql immutable set search_path = '' as $$
  select regexp_replace(regexp_replace(lower(btrim(coalesce(t, ''))), '\s+', ' ', 'g'), '\.$', '');
$$;

-- Band from a portal_settings table (json rows {min, band}) for a score scaled to 40.
create or replace function public.portal_band(p_rows jsonb, p_correct int, p_total int)
returns numeric language sql immutable set search_path = '' as $$
  select case when coalesce(p_total, 0) = 0 then null else coalesce((
    select (r->>'band')::numeric from jsonb_array_elements(p_rows) r
     where round(p_correct::numeric * 40 / p_total) >= (r->>'min')::int
     order by (r->>'min')::int desc limit 1), 0) end;
$$;

-- Submit: marks Listening and Reading on the server, stores raw scores and bands.
create or replace function public.portal_submit(p_attempt uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  a record; v_settings jsonb; v_exam text; v_results jsonb := '{}'::jsonb;
  q record; v_given jsonb; v_ok boolean;
  lc int := 0; lt int := 0; rc int := 0; rt int := 0;
  v_default jsonb := '[{"min":39,"band":9},{"min":37,"band":8.5},{"min":35,"band":8},{"min":33,"band":7.5},{"min":30,"band":7},{"min":27,"band":6.5},{"min":23,"band":6},{"min":19,"band":5.5},{"min":15,"band":5},{"min":13,"band":4.5},{"min":10,"band":4},{"min":8,"band":3.5},{"min":6,"band":3},{"min":4,"band":2.5},{"min":3,"band":2}]';
  v_general jsonb := '[{"min":40,"band":9},{"min":39,"band":8.5},{"min":37,"band":8},{"min":36,"band":7.5},{"min":34,"band":7},{"min":32,"band":6.5},{"min":30,"band":6},{"min":27,"band":5.5},{"min":23,"band":5},{"min":19,"band":4.5},{"min":15,"band":4},{"min":12,"band":3.5},{"min":9,"band":3},{"min":6,"band":2.5},{"min":4,"band":2}]';
begin
  select * into a from public.portal_attempts where id = p_attempt and profile_id = (select auth.uid()) for update;
  if not found then raise exception 'Attempt not found.' using errcode = '42501'; end if;
  if a.status = 'submitted' then return jsonb_build_object('id', a.id); end if;

  select value into v_settings from public.site_settings where key = 'portal_settings';
  select coalesce(m.exam_type, 'academic') into v_exam from public.portal_mock_tests m where m.id = a.mock_id;

  for q in
    select sq.id, sq.type, sq.answers, s.skill
      from public.set_questions sq join public.practice_sets s on s.id = sq.set_id
     where (a.kind = 'practice' and sq.set_id = a.set_id)
        or (a.kind = 'mock' and sq.set_id in (select set_id from public.portal_mock_items where mock_id = a.mock_id))
  loop
    continue when q.skill not in ('listening', 'reading') or q.type = 'speaking_question';
    v_given := a.answers -> (q.id::text);
    if q.type = 'mcq_multiple' then
      v_ok := v_given is not null and jsonb_typeof(v_given) = 'array'
        and (select coalesce(array_agg(upper(x) order by upper(x)), '{}') from jsonb_array_elements_text(v_given) x)
          = (select coalesce(array_agg(upper(x) order by upper(x)), '{}') from unnest(q.answers) x);
    else
      v_ok := v_given is not null and jsonb_typeof(v_given) = 'string'
        and exists (select 1 from unnest(q.answers) x where public.portal_norm(x) = public.portal_norm(v_given #>> '{}'));
    end if;
    v_results := v_results || jsonb_build_object(q.id::text, v_ok);
    if q.skill = 'listening' then lt := lt + 1; if v_ok then lc := lc + 1; end if;
    else rt := rt + 1; if v_ok then rc := rc + 1; end if; end if;
  end loop;

  update public.portal_attempts set
    status = 'submitted', submitted_at = now(), results = v_results,
    listening_correct = case when lt > 0 then lc end, listening_total = nullif(lt, 0),
    reading_correct = case when rt > 0 then rc end, reading_total = nullif(rt, 0),
    listening_band = public.portal_band(coalesce(v_settings->'listening', v_default), lc, lt),
    reading_band = public.portal_band(case when v_exam = 'general' then coalesce(v_settings->'readingGeneral', v_general)
                                       else coalesce(v_settings->'readingAcademic', v_default) end, rc, rt)
  where id = a.id;
  return jsonb_build_object('id', a.id);
end;
$$;

-- Result with the correct answers (only after submitting, and if the test allows it).
create or replace function public.portal_result(p_attempt uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare a record; v_show text := 'after_submit'; v_keys jsonb;
begin
  select * into a from public.portal_attempts where id = p_attempt and (profile_id = (select auth.uid()) or public.is_teacher());
  if not found then raise exception 'Result not found.' using errcode = '42501'; end if;
  if a.status <> 'submitted' then raise exception 'This attempt is not submitted yet.'; end if;
  if a.kind = 'mock' then select show_answers into v_show from public.portal_mock_tests where id = a.mock_id; end if;
  if v_show = 'after_submit' or (v_show = 'after_review' and a.writing_band is not null) or public.is_teacher() then
    select coalesce(jsonb_object_agg(q.id::text, jsonb_build_object('answers', to_jsonb(q.answers), 'explanation', q.explanation)), '{}'::jsonb)
      into v_keys from public.set_questions q
     where (a.kind = 'practice' and q.set_id = a.set_id)
        or (a.kind = 'mock' and q.set_id in (select set_id from public.portal_mock_items where mock_id = a.mock_id));
  end if;
  return jsonb_build_object('keys', v_keys, 'show', v_show);
end;
$$;

revoke execute on function public.portal_can_open(boolean), public.portal_set_json(uuid), public.portal_start(text, uuid),
  public.portal_attempt_paper(uuid), public.portal_save(uuid, jsonb, jsonb), public.portal_submit(uuid), public.portal_result(uuid)
  from public, anon;
grant execute on function public.portal_start(text, uuid), public.portal_attempt_paper(uuid), public.portal_save(uuid, jsonb, jsonb),
  public.portal_submit(uuid), public.portal_result(uuid) to authenticated;
