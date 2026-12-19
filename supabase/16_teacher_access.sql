-- Teachers see only their own classes (batches.teacher_id) and the students enrolled in them.
create or replace function public.is_teacher()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('teacher', 'admin'));
$$;

create or replace function public.teaches_batch(p_batch_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.batches b where b.id = p_batch_id and b.teacher_id = (select auth.uid()));
$$;

create or replace function public.teaches_student(p_profile_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.enrollments e join public.batches b on b.id = e.batch_id
    where e.user_id = p_profile_id and b.teacher_id = (select auth.uid())
  );
$$;

revoke execute on function public.is_teacher(), public.teaches_batch(uuid), public.teaches_student(uuid) from public, anon;
grant execute on function public.is_teacher(), public.teaches_batch(uuid), public.teaches_student(uuid) to authenticated;

create policy "teachers read their classes" on public.batches for select to authenticated
  using (teacher_id = (select auth.uid()));
create policy "teachers read their class enrollments" on public.enrollments for select to authenticated
  using ((select public.teaches_batch(batch_id)));
create policy "teachers read their students" on public.profiles for select to authenticated
  using ((select public.teaches_student(id)));

-- Table privileges for the new portal tables (RLS above still decides which rows).
grant select, insert, update, delete on public.branches, public.plans to authenticated;
grant select, insert, update, delete on public.notifications to authenticated;
