-- Batch schedule on the home page: class time and a "show on home" switch.
alter table public.batches add column if not exists class_time text;
alter table public.batches add column if not exists show_on_home boolean not null default false;
create index if not exists batches_home_idx on public.batches (show_on_home, starts_on) where show_on_home;
