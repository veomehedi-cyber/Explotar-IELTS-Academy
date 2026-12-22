-- Teacher review of Writing / Speaking: comments column, practice waits for a teacher, portal_review RPC.
alter table public.portal_attempts add column if not exists teacher_comments jsonb;

create or replace function public.portal_practice_needs_teacher(p_set uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.practice_sets s where s.id = p_set and s.skill in ('writing', 'speaking'))
      or exists (select 1 from public.set_questions sq join public.practice_sets s on s.id = sq.set_id
                  where sq.set_id = p_set and s.skill in ('listening', 'reading') and sq.type <> 'speaking_question'
                    and coalesce(array_length(sq.answers, 1), 0) = 0);
$$;
revoke execute on function public.portal_practice_needs_teacher(uuid) from public, anon;

create or replace function public.portal_review(p_attempt uuid, p_writing numeric, p_speaking numeric, p_comments jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare a record; w numeric; s numeric;
begin
  if not public.is_teacher() then raise exception 'Only teachers can review.' using errcode = '42501'; end if;
  select * into a from public.portal_attempts where id = p_attempt and status = 'submitted' for update;
  if not found then raise exception 'Attempt not found.'; end if;
  w := case when p_writing between 0 and 9 then round(p_writing * 2) / 2 end;
  s := case when p_speaking between 0 and 9 then round(p_speaking * 2) / 2 end;
  update public.portal_attempts set
    writing_band = coalesce(w, writing_band), speaking_band = coalesce(s, speaking_band),
    teacher_comments = coalesce(p_comments, '{}'::jsonb), marked_at = now(), results = coalesce(results, '{}'::jsonb),
    overall_band = case when listening_band is not null and reading_band is not null and coalesce(w, writing_band) is not null and coalesce(s, speaking_band) is not null
      then round(((listening_band + reading_band + coalesce(w, writing_band) + coalesce(s, speaking_band)) / 4) * 2) / 2 else overall_band end
  where id = a.id;
  return jsonb_build_object('id', a.id);
end;
$$;
revoke execute on function public.portal_review(uuid, numeric, numeric, jsonb) from public, anon;
grant execute on function public.portal_review(uuid, numeric, numeric, jsonb) to authenticated;

create or replace function public.portal_submit(p_attempt uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  a record; v_settings jsonb; v_exam text; v_results jsonb := '{}'::jsonb;
  q record; v_given jsonb; v_ok boolean; v_manual boolean := false;
  lc int := 0; lt int := 0; rc int := 0; rt int := 0;
  v_default jsonb := '[{"min":39,"band":9},{"min":37,"band":8.5},{"min":35,"band":8},{"min":33,"band":7.5},{"min":30,"band":7},{"min":27,"band":6.5},{"min":23,"band":6},{"min":19,"band":5.5},{"min":15,"band":5},{"min":13,"band":4.5},{"min":10,"band":4},{"min":8,"band":3.5},{"min":6,"band":3},{"min":4,"band":2.5},{"min":3,"band":2}]';
  v_general jsonb := '[{"min":40,"band":9},{"min":39,"band":8.5},{"min":37,"band":8},{"min":36,"band":7.5},{"min":34,"band":7},{"min":32,"band":6.5},{"min":30,"band":6},{"min":27,"band":5.5},{"min":23,"band":5},{"min":19,"band":4.5},{"min":15,"band":4},{"min":12,"band":3.5},{"min":9,"band":3},{"min":6,"band":2.5},{"min":4,"band":2}]';
begin
  select * into a from public.portal_attempts where id = p_attempt and profile_id = (select auth.uid()) for update;
  if not found then raise exception 'Attempt not found.' using errcode = '42501'; end if;
  if a.status = 'submitted' then return jsonb_build_object('id', a.id); end if;

  if a.kind = 'mock' then select coalesce(m.manual_marking, false) into v_manual from public.portal_mock_tests m where m.id = a.mock_id;
  else
    v_manual := public.portal_practice_needs_teacher(a.set_id);
  end if;
  if v_manual then
    update public.portal_attempts set status = 'submitted', submitted_at = now(), results = null where id = a.id;
    return jsonb_build_object('id', a.id);
  end if;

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

