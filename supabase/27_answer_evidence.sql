-- Where in the passage each answer comes from: {"text": quoted words, "start": character offset}.
-- Never part of the paper; students get it with the answer key, after submitting.
alter table public.set_questions add column if not exists evidence jsonb;

create or replace function public.portal_result(p_attempt uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare a record; v_show text := 'after_submit'; v_keys jsonb;
begin
  select * into a from public.portal_attempts where id = p_attempt and (profile_id = (select auth.uid()) or public.is_teacher());
  if not found then raise exception 'Result not found.' using errcode = '42501'; end if;
  if a.status <> 'submitted' then raise exception 'This attempt is not submitted yet.'; end if;
  if a.kind = 'mock' then select show_answers into v_show from public.portal_mock_tests where id = a.mock_id; end if;
  if v_show = 'after_submit' or (v_show = 'after_review' and a.writing_band is not null) or public.is_teacher() then
    select coalesce(jsonb_object_agg(q.id::text, jsonb_build_object('answers', to_jsonb(q.answers), 'explanation', q.explanation, 'evidence', q.evidence)), '{}'::jsonb)
      into v_keys from public.set_questions q
     where (a.kind = 'practice' and q.set_id = a.set_id)
        or (a.kind = 'mock' and q.set_id in (select set_id from public.portal_mock_items where mock_id = a.mock_id));
  end if;
  return jsonb_build_object('keys', v_keys, 'show', v_show);
end;
$$;

-- Question numbers and types only (no text, no answers), so students see what a test contains.
create or replace function public.portal_set_types(p_sets uuid[])
returns table (set_id uuid, number int, type text) language sql stable security definer set search_path = '' as $$
  select q.set_id, q.number::int, q.type::text from public.set_questions q join public.practice_sets s on s.id = q.set_id
   where q.set_id = any (p_sets) and (s.status = 'published' or public.is_admin()) order by q.set_id, q.number;
$$;
revoke execute on function public.portal_set_types(uuid[]) from public, anon;
grant execute on function public.portal_set_types(uuid[]) to authenticated;
