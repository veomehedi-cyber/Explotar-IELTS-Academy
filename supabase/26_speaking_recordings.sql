-- Speaking answers are recorded in the browser and stored privately: students write only into their own
-- folder ({user id}/…); the student and teachers/admins can listen.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('speaking', 'speaking', false, 15728640, array['audio/webm','audio/ogg','audio/mp4','audio/mpeg','audio/x-m4a','audio/aac','audio/wav'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "speaking: students upload own" on storage.objects;
create policy "speaking: students upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'speaking' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "speaking: owner or teacher reads" on storage.objects;
create policy "speaking: owner or teacher reads" on storage.objects for select to authenticated
  using (bucket_id = 'speaking' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_teacher())));

drop policy if exists "speaking: owner or admin deletes" on storage.objects;
create policy "speaking: owner or admin deletes" on storage.objects for delete to authenticated
  using (bucket_id = 'speaking' and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_admin())));
