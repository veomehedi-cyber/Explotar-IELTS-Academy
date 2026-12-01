-- Student location, asked for on first visit to the dashboard together with the phone number.
alter table public.profiles add column if not exists district text;
alter table public.profiles add column if not exists upazila text;
grant update (district, upazila) on public.profiles to authenticated;
