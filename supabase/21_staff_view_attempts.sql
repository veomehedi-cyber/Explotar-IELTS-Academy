-- Teachers and admins can open any student's submitted attempt (questions + the student's answers),
-- so the admin Results page can show each student's report. Students still see only their own.
create or replace function public.portal_attempt_paper(p_attempt uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare a record; m record; v_sets jsonb;
begin
  select * into a from public.portal_attempts
   where id = p_attempt and (profile_id = (select auth.uid()) or (status = 'submitted' and public.is_teacher()));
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
