-- =====================================================================
-- Explotar IELTS Academy: admin panel uploads
-- Run AFTER 04_auth_dashboard.sql. Safe to run more than once.
--
-- One public bucket, "media", for success-story photos, blog/course images and
-- resource PDFs. Anyone can VIEW a file by its public URL (the website needs that);
-- only admins can upload, replace or delete.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true,
  10 * 1024 * 1024,                                   -- 10 MB per file
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'application/pdf']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Public URLs of a public bucket work without a SELECT policy, so no SELECT policy is
-- added: that keeps visitors from LISTING every file in the bucket.

drop policy if exists "Admins upload media" on storage.objects;
create policy "Admins upload media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));

drop policy if exists "Admins update media" on storage.objects;
create policy "Admins update media"
  on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));

drop policy if exists "Admins delete media" on storage.objects;
create policy "Admins delete media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

-- Upsert (replacing a file) also needs SELECT on the row for the uploader.
drop policy if exists "Admins read media" on storage.objects;
create policy "Admins read media"
  on storage.objects for select to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
