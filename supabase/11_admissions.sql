-- Online admission: applications with mobile-banking payment details and a payment screenshot.

-- Courses: which appear on the admission page, and how much is paid at admission.
alter table public.courses add column if not exists admission_open boolean not null default false;
alter table public.courses add column if not exists admission_fee integer check (admission_fee is null or admission_fee >= 0);
-- Batches: last day to apply (drives the countdown).
alter table public.batches add column if not exists admission_deadline date;

create sequence if not exists public.admission_no_seq start 1001;

create table if not exists public.admissions (
  id              uuid primary key default gen_random_uuid(),
  application_no  text not null unique default ('EXP-' || nextval('public.admission_no_seq')),
  user_id         uuid references auth.users (id) on delete set null,
  -- personal
  full_name       text not null check (length(full_name) between 2 and 100),
  email           text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone           text not null check (phone ~ '^01[3-9][0-9]{8}$'),
  education       text,
  profession      text,
  location        text not null default 'bangladesh' check (location in ('bangladesh', 'abroad')),
  district        text,
  country         text,
  -- course
  course_id       uuid references public.courses (id) on delete set null,
  batch_id        uuid references public.batches (id) on delete set null,
  course_title    text not null,
  batch_name      text,
  module          text check (module is null or module in ('academic', 'general', 'not_sure')),
  current_level   text,
  referred_by     text,
  -- payment
  fee_due         integer,
  amount_paid     integer check (amount_paid is null or amount_paid >= 0),
  payment_method  text not null check (payment_method in ('bkash', 'nagad', 'rocket')),
  payment_type    text not null check (payment_type in ('send_money', 'agent')),
  sender_number   text,
  transaction_id  text,
  agent_last4     text check (agent_last4 is null or agent_last4 ~ '^[0-9]{4}$'),
  screenshot_path text,
  -- review
  status          text not null default 'pending' check (status in ('pending', 'verified', 'enrolled', 'rejected')),
  admin_note      text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint admissions_payment_proof check (
    (payment_type = 'send_money' and transaction_id is not null) or
    (payment_type = 'agent' and agent_last4 is not null)
  )
);
create index if not exists admissions_status_idx on public.admissions (status, created_at desc);
create index if not exists admissions_user_idx on public.admissions (user_id);

drop trigger if exists admissions_updated_at on public.admissions;
create trigger admissions_updated_at before update on public.admissions
  for each row execute function public.set_updated_at();

alter table public.admissions enable row level security;
drop policy if exists "Admins manage admissions" on public.admissions;
create policy "Admins manage admissions" on public.admissions for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Students read own admissions" on public.admissions;
create policy "Students read own admissions" on public.admissions for select to authenticated
  using (user_id = (select auth.uid()));
grant select on public.admissions to authenticated;
grant insert, update, delete on public.admissions to authenticated;

-- Public submit: validates against live course data and returns the application number.
create or replace function public.submit_admission(p jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_course public.courses%rowtype;
  v_batch  public.batches%rowtype;
  v_no     text;
  v_type   text := p->>'payment_type';
  v_phone  text := regexp_replace(coalesce(p->>'phone', ''), '[^0-9]', '', 'g');
begin
  if v_phone like '880%' then v_phone := substr(v_phone, 3); end if;

  select * into v_course from public.courses
   where id = (p->>'course_id')::uuid and status = 'published' and admission_open;
  if not found then
    raise exception 'This course is not open for admission' using errcode = '22023';
  end if;

  if nullif(p->>'batch_id', '') is not null then
    select * into v_batch from public.batches
     where id = (p->>'batch_id')::uuid and course_id = v_course.id and status = 'published';
    if not found then
      raise exception 'Please choose a valid batch' using errcode = '22023';
    end if;
  end if;

  if coalesce(p->>'screenshot_path', '') !~ '^proofs/[0-9a-f-]{36}\.(png|jpe?g|webp)$' then
    raise exception 'Please upload the payment screenshot' using errcode = '22023';
  end if;

  insert into public.admissions (
    user_id, full_name, email, phone, education, profession, location, district, country,
    course_id, batch_id, course_title, batch_name, module, current_level, referred_by,
    fee_due, amount_paid, payment_method, payment_type, sender_number, transaction_id, agent_last4, screenshot_path
  ) values (
    auth.uid(), trim(p->>'full_name'), lower(trim(p->>'email')), v_phone,
    nullif(p->>'education', ''), nullif(p->>'profession', ''), coalesce(nullif(p->>'location', ''), 'bangladesh'),
    nullif(p->>'district', ''), nullif(trim(p->>'country'), ''),
    v_course.id, v_batch.id, v_course.title, v_batch.name,
    nullif(p->>'module', ''), nullif(p->>'current_level', ''), nullif(trim(p->>'referred_by'), ''),
    coalesce(v_course.admission_fee, v_course.price_bdt), nullif(p->>'amount_paid', '')::integer,
    p->>'payment_method', v_type,
    case when v_type = 'send_money' then nullif(regexp_replace(coalesce(p->>'sender_number', ''), '[^0-9]', '', 'g'), '') end,
    nullif(upper(trim(p->>'transaction_id')), ''),
    case when v_type = 'agent' then nullif(p->>'agent_last4', '') end,
    p->>'screenshot_path'
  ) returning application_no into v_no;

  return v_no;
end;
$$;
revoke execute on function public.submit_admission(jsonb) from public;
grant execute on function public.submit_admission(jsonb) to anon, authenticated;

-- Private bucket for payment screenshots: anyone may upload one image, only admins may view.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-proofs', 'payment-proofs', false, 5242880, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp'];

drop policy if exists "Anyone can upload a payment proof" on storage.objects;
create policy "Anyone can upload a payment proof" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'payment-proofs' and name ~ '^proofs/[0-9a-f-]{36}\.(png|jpe?g|webp)$');
drop policy if exists "Admins read payment proofs" on storage.objects;
create policy "Admins read payment proofs" on storage.objects for select to authenticated
  using (bucket_id = 'payment-proofs' and (select public.is_admin()));
drop policy if exists "Admins delete payment proofs" on storage.objects;
create policy "Admins delete payment proofs" on storage.objects for delete to authenticated
  using (bucket_id = 'payment-proofs' and (select public.is_admin()));

-- Start with every published course open for admission (admins can untick per course).
update public.courses set admission_open = true where status = 'published';
