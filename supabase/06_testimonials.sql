-- =====================================================================
-- Explotar IELTS Academy: video and screenshot testimonials
-- Run AFTER 05_admin_storage.sql. Safe to run more than once.
-- =====================================================================

-- Allow review videos in the public "media" bucket (admins only can upload, see 05).
update storage.buckets
   set file_size_limit = 50 * 1024 * 1024,
       allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif','image/avif','application/pdf','video/mp4','video/webm','video/quicktime']
 where id = 'media';

do $$ begin
  create type public.testimonial_kind as enum ('video', 'image');
exception when duplicate_object then null; end $$;

create table if not exists public.testimonials (
  id            uuid primary key default gen_random_uuid(),
  kind          public.testimonial_kind not null default 'video',
  student_name  text,
  caption       text,
  media_url     text not null check (media_url ~* '^https://'),   -- the video file or the screenshot
  poster_url    text check (poster_url is null or poster_url ~* '^https://'),  -- thumbnail for videos
  facebook_url  text check (facebook_url is null or facebook_url ~* '^https://'),
  course_id     uuid references public.courses (id) on delete set null,
  is_featured   boolean not null default false,               -- shown on the home page
  status        public.content_status not null default 'draft',
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists testimonials_status_idx on public.testimonials (status, sort_order);

drop trigger if exists testimonials_set_updated_at on public.testimonials;
create trigger testimonials_set_updated_at before update on public.testimonials
  for each row execute function public.set_updated_at();

alter table public.testimonials enable row level security;
revoke all on public.testimonials from anon, authenticated;
grant select on public.testimonials to anon, authenticated;
grant insert, update, delete on public.testimonials to authenticated;

drop policy if exists "Public reads published testimonials" on public.testimonials;
create policy "Public reads published testimonials" on public.testimonials
  for select to anon, authenticated using (status = 'published');

drop policy if exists "Admins manage testimonials" on public.testimonials;
create policy "Admins manage testimonials" on public.testimonials
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
