-- CareConnect: DRAF skema Supabase. Belum dijalankan ke project Supabase mana pun.
-- Pemetaan dari data lama ada di docs/rombak/PETA-ALUR.md.
--
-- Prinsip:
--   1. Semua tabel pakai RLS, dan hak akses (grant) diberikan satu per satu.
--   2. Perubahan yang punya aturan (status booking, pembayaran, versi rencana, verifikasi)
--      hanya lewat fungsi RPC, supaya aturannya tidak bisa dilewati dari browser.
--   3. Teks notifikasi disimpan sebagai jenis + parameter, jadi bisa tampil dalam ID maupun EN.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to anon, authenticated;

-- Project Supabase lama memberi akses otomatis ke tabel dan fungsi baru. Matikan dulu.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
alter default privileges in schema private revoke execute on functions from public;

-- ============ Tipe ============
create type public.user_role as enum ('seeker', 'caregiver', 'admin');
create type public.application_status as enum ('pending', 'approved', 'rejected');
create type public.check_kind as enum ('identity', 'background', 'certificate', 'references');
create type public.check_status as enum ('none', 'pending', 'verified', 'rejected');
create type public.weekday as enum ('mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun');
create type public.shift as enum ('morning', 'afternoon', 'evening', 'night');
create type public.booking_status as enum ('pending', 'confirmed', 'active', 'completed', 'declined', 'cancelled');
create type public.payment_status as enum ('unpaid', 'cash_due', 'paid');
create type public.payment_method as enum ('transfer', 'ewallet', 'cash');

-- ============ Data acuan ============
create table public.areas (id text primary key, name text not null);
create table public.needs (id text primary key, name_en text not null, name_id text not null, icon text not null default 'heart');
create table public.categories (
  id text primary key, name_en text not null, name_id text not null,
  blurb_en text not null default '', blurb_id text not null default '',
  icon text not null default 'heart', active boolean not null default true
);
create table public.category_needs (
  category_id text references public.categories on delete cascade,
  need_id text references public.needs on delete cascade,
  position smallint not null default 0,
  primary key (category_id, need_id)
);

-- ============ Akun ============
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  role public.user_role not null default 'seeker',
  full_name text not null check (length(trim(full_name)) between 1 and 120),
  phone text not null default '',
  area_id text references public.areas,
  language text not null default 'id' check (language in ('id', 'en')),
  suspended_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.caregivers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles on delete cascade, -- null = pendamping fiktif bawaan demo
  display_name text not null,
  photo_url text not null default '',
  headline text not null default '' check (length(headline) <= 110),
  bio text not null default '',
  rate integer not null check (rate between 30000 and 300000),
  years_exp smallint not null default 0 check (years_exp between 0 and 50),
  languages text[] not null default '{Indonesian}',
  availability jsonb not null default '{}',   -- {"mon":["morning","evening"]}, sama dengan data lama
  application_status public.application_status not null default 'pending',
  application_note text not null default '',  -- alasan admin saat minta perbaikan
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  suspended_at timestamptz,
  -- rating awal untuk data demo; ulasan baru dihitung di view caregiver_ratings
  base_rating numeric(2,1) not null default 0, base_reviews integer not null default 0, base_accuracy smallint not null default 0
);
create table public.caregiver_categories (
  caregiver_id uuid references public.caregivers on delete cascade,
  category_id text references public.categories, primary key (caregiver_id, category_id)
);
create table public.caregiver_skills (
  caregiver_id uuid references public.caregivers on delete cascade,
  need_id text references public.needs, primary key (caregiver_id, need_id)
);
create table public.caregiver_areas (
  caregiver_id uuid references public.caregivers on delete cascade,
  area_id text references public.areas, primary key (caregiver_id, area_id)
);
create table public.caregiver_passports (
  caregiver_id uuid primary key references public.caregivers on delete cascade,
  style text not null default '', communication text not null default '',
  routine text[] not null default '{}', boundaries text[] not null default '{}',
  certs jsonb not null default '[]', refs jsonb not null default '[]'
);
create table public.caregiver_checks (
  caregiver_id uuid references public.caregivers on delete cascade,
  kind public.check_kind, status public.check_status not null default 'none',
  updated_at timestamptz not null default now(), primary key (caregiver_id, kind)
);

-- ============ Asesmen dan booking ============
create table public.assessments (
  seeker_id uuid primary key references public.profiles on delete cascade,
  category_id text not null references public.categories,
  recipient_name text not null, recipient_age smallint check (recipient_age between 0 and 110),
  relation text not null default 'Parent',
  needs text[] not null check (cardinality(needs) > 0), recovery_other text not null default '',
  days public.weekday[] not null check (cardinality(days) > 0),
  shifts public.shift[] not null check (cardinality(shifts) > 0),
  hours smallint not null default 4 check (hours between 1 and 12),
  start_date date, area_id text references public.areas,
  budget_max integer not null default 0 check (budget_max >= 0), -- 0 = tanpa batas
  notes text not null default '', completed_at timestamptz not null default now()
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  code bigint generated always as identity (start with 1001) unique, -- tampil sebagai b-1001
  seeker_id uuid not null references public.profiles,
  seeker_name text not null, seeker_phone text not null, address text not null,
  caregiver_id uuid not null references public.caregivers,
  category_id text not null references public.categories,
  recipient_name text not null check (length(trim(recipient_name)) > 0),
  start_date date not null, days public.weekday[] not null check (cardinality(days) > 0),
  shift public.shift not null, start_time time not null,
  hours smallint not null check (hours between 1 and 12), weeks smallint not null check (weeks between 1 and 12),
  area_id text references public.areas, notes text not null default '',
  rate integer not null,
  est_cost bigint generated always as (rate::bigint * hours * cardinality(days) * weeks) stored,
  status public.booking_status not null default 'pending',
  created_at timestamptz not null default now()
);
create index on public.bookings (seeker_id, created_at desc);
create index on public.bookings (caregiver_id, status);

create table public.booking_events (
  id bigint generated always as identity primary key,
  booking_id uuid not null references public.bookings on delete cascade,
  status public.booking_status not null, actor_name text not null, note text not null default '',
  created_at timestamptz not null default now()
);
create index on public.booking_events (booking_id);

create table public.payments ( -- simulasi, tidak pernah menyimpan data rekening atau kartu
  booking_id uuid primary key references public.bookings on delete cascade,
  status public.payment_status not null default 'unpaid', method public.payment_method,
  reference text, recorded_at timestamptz, paid_at timestamptz
);

create table public.messages (
  id bigint generated always as identity primary key,
  booking_id uuid not null references public.bookings on delete cascade,
  sender_id uuid not null default auth.uid() references public.profiles,
  body text not null check (length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index on public.messages (booking_id, created_at);

-- ============ Kesinambungan perawatan ============
create table public.care_plans (
  booking_id uuid primary key references public.bookings on delete cascade,
  version integer not null, recipient_name text not null, recipient_age smallint check (recipient_age between 0 and 110),
  goals text[] not null check (cardinality(goals) > 0),
  updated_by text not null, updated_at timestamptz not null default now(),
  acknowledged_by text, acknowledged_at timestamptz -- dikosongkan setiap versi baru
);
create table public.care_plan_versions (
  booking_id uuid references public.care_plans on delete cascade, version integer,
  goals text[] not null, note text not null default '', author_name text not null,
  created_at timestamptz not null default now(), primary key (booking_id, version)
);
create table public.daily_reports (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings on delete cascade,
  report_date date not null, visit_type text not null default 'care' check (visit_type in ('care', 'appointment', 'other')),
  mood smallint not null check (mood between 1 and 5),
  activities text not null default '', note text not null default '',
  photo_path text, -- bucket privat report-photos, path: <booking_id>/<file>
  incident_severity text check (incident_severity in ('minor', 'serious')), incident_text text not null default '',
  created_at timestamptz not null default now(),
  unique (booking_id, report_date),
  check (incident_severity is null or length(trim(incident_text)) > 0),
  check (length(trim(activities || note)) > 0)
);
create table public.handovers (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings on delete cascade,
  from_caregiver_id uuid not null references public.caregivers,
  to_caregiver_id uuid references public.caregivers,
  reason text not null, rhythm text not null default '', works text not null default '', avoid text not null default '',
  health text not null default '', family text not null default '', open_items text not null default '',
  created_by uuid not null default auth.uid() references public.profiles,
  created_at timestamptz not null default now(), acknowledged_at timestamptz,
  check (to_caregiver_id is distinct from from_caregiver_id),
  check (length(trim(rhythm || works || avoid || health || family || open_items)) > 0)
);
create index on public.handovers (booking_id);
create index on public.handovers (to_caregiver_id);
create table public.care_contacts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles on delete cascade,
  name text not null default '', email text not null check (email ~ '^\S+@\S+\.\S+$')
);
create unique index on public.care_contacts (owner_id, lower(email));

-- ============ Masukan, keluhan, notifikasi ============
create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings on delete cascade,
  caregiver_id uuid not null references public.caregivers, author_name text not null,
  punctuality smallint not null check (punctuality between 1 and 5), communication smallint not null check (communication between 1 and 5),
  care smallint not null check (care between 1 and 5), compatibility smallint not null check (compatibility between 1 and 5),
  accuracy text not null check (accuracy in ('close', 'roughly', 'off')),
  comment text not null default '', hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.feedback (caregiver_id);
create table public.complaints (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings on delete cascade,
  reporter_id uuid not null default auth.uid() references public.profiles,
  category text not null, severity text not null check (severity in ('low', 'medium', 'high')),
  body text not null check (length(trim(body)) >= 15),
  status text not null default 'open' check (status in ('open', 'review', 'resolved')), resolution text not null default '',
  created_at timestamptz not null default now(),
  check (status <> 'resolved' or length(trim(resolution)) > 0)
);
create index on public.complaints (booking_id);
create index on public.complaints (reporter_id);
create table public.safety_checks (
  profile_id uuid default auth.uid() references public.profiles on delete cascade, item smallint check (item between 0 and 6),
  primary key (profile_id, item)
);
create table public.notifications (
  id bigint generated always as identity primary key,
  recipient_id uuid not null references public.profiles on delete cascade,
  booking_id uuid references public.bookings on delete cascade,
  kind text not null, params jsonb not null default '{}', urgent boolean not null default false,
  read_at timestamptz, created_at timestamptz not null default now()
);
create index on public.notifications (recipient_id, created_at desc);

-- ============ Fungsi bantu (tidak terbuka lewat API) ============
create function private.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and suspended_at is null) $$;
create function private.my_name() returns text language sql stable security definer set search_path = '' as $$
  select full_name from public.profiles where id = auth.uid() $$;
create function private.is_active() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and suspended_at is null) $$;
create function private.my_caregiver_id() returns uuid language sql stable security definer set search_path = '' as $$
  select c.id from public.caregivers c join public.profiles p on p.id = c.profile_id
  where p.id = auth.uid() and p.suspended_at is null and c.suspended_at is null $$;
-- sisi pengguna di sebuah booking: 'seeker', 'caregiver', atau null
create function private.booking_side(b uuid) returns text language sql stable security definer set search_path = '' as $$
  select case when seeker_id = auth.uid() and private.is_active() then 'seeker'
              when caregiver_id = private.my_caregiver_id() then 'caregiver' end
  from public.bookings where id = b $$;
create function private.booking_open(b uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.bookings where id = b and status in ('confirmed', 'active', 'completed')) $$;
create function private.caregiver_public(c uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.caregivers where id = c and application_status = 'approved' and suspended_at is null) $$;
-- catatan serah terima tanpa penerima boleh dibaca pendamping lain untuk orang yang sama
create function private.serves_same_person(b uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.bookings o join public.bookings m
    on m.seeker_id = o.seeker_id and lower(trim(m.recipient_name)) = lower(trim(o.recipient_name))
    where o.id = b and m.caregiver_id = private.my_caregiver_id() and m.status in ('confirmed', 'active', 'completed')) $$;
-- keluarga tetap bisa melihat pendamping yang pernah dipesan walau sudah nonaktif
create function private.booked_by_me(c uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.bookings where caregiver_id = c and seeker_id = auth.uid()) $$;
create function private.notify_caregiver(c uuid, b uuid, k text, p jsonb) returns void language sql security definer set search_path = '' as $$
  insert into public.notifications (recipient_id, booking_id, kind, params)
  select profile_id, b, k, p from public.caregivers where id = c and profile_id is not null $$;

-- ============ Trigger ============
-- Akun baru: peran admin tidak pernah bisa diminta dari form daftar.
create function private.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, role, full_name, phone) values (new.id,
    case when new.raw_user_meta_data ->> 'role' = 'caregiver' then 'caregiver' else 'seeker' end::public.user_role,
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Pengguna'), 120),
    coalesce(new.raw_user_meta_data ->> 'phone', ''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();

create function private.feedback_defaults() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  select caregiver_id, seeker_name into new.caregiver_id, new.author_name from public.bookings where id = new.booking_id;
  return new;
end $$;
create trigger feedback_defaults before insert on public.feedback for each row execute function private.feedback_defaults();

-- Laporan pertama otomatis memulai perawatan; insiden serius memberi tahu keluarga.
create function private.after_report() returns trigger language plpgsql security definer set search_path = '' as $$
declare b public.bookings;
begin
  update public.bookings set status = 'active' where id = new.booking_id and status = 'confirmed' returning * into b;
  if found then insert into public.booking_events (booking_id, status, actor_name, note) values (b.id, 'active', private.my_name(), 'first_report'); end if;
  if new.incident_severity = 'serious' and (tg_op = 'INSERT' or old.incident_severity is distinct from 'serious') then
    insert into public.notifications (recipient_id, booking_id, kind, params, urgent)
    select k.seeker_id, k.id, 'serious_incident', jsonb_build_object('caregiver', c.display_name, 'recipient', k.recipient_name), true
    from public.bookings k join public.caregivers c on c.id = k.caregiver_id where k.id = new.booking_id;
  end if;
  return new;
end $$;
create trigger after_report after insert or update on public.daily_reports for each row execute function private.after_report();

-- ============ RPC ============
create function public.create_booking(p_caregiver uuid, p_category text, p_recipient text, p_phone text, p_address text,
  p_start date, p_days public.weekday[], p_shift public.shift, p_time time, p_hours int, p_weeks int, p_area text default null, p_notes text default '')
returns uuid language plpgsql security definer set search_path = '' as $$
declare me public.profiles; cg public.caregivers; new_id uuid; d public.weekday[];
begin
  select * into me from public.profiles where id = auth.uid() and role = 'seeker' and suspended_at is null;
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
  select * into cg from public.caregivers where id = p_caregiver and application_status = 'approved' and suspended_at is null;
  if not found then raise exception 'caregiver_unavailable'; end if;
  if p_start <= (now() at time zone 'Asia/Jakarta')::date then raise exception 'start_date_must_be_future'; end if;
  if coalesce(trim(p_phone), '') = '' or coalesce(trim(p_address), '') = '' then raise exception 'contact_required'; end if;
  select array_agg(distinct x order by x) into d from unnest(p_days) x;
  insert into public.bookings (seeker_id, seeker_name, seeker_phone, address, caregiver_id, category_id, recipient_name,
    start_date, days, shift, start_time, hours, weeks, area_id, notes, rate)
  values (me.id, me.full_name, trim(p_phone), trim(p_address), cg.id, p_category, trim(p_recipient),
    p_start, d, p_shift, p_time, p_hours, p_weeks, p_area, coalesce(p_notes, ''), cg.rate) returning id into new_id;
  insert into public.booking_events (booking_id, status, actor_name) values (new_id, 'pending', me.full_name);
  insert into public.payments (booking_id) values (new_id);
  perform private.notify_caregiver(cg.id, new_id, 'booking_requested', jsonb_build_object('seeker', me.full_name, 'recipient', trim(p_recipient)));
  return new_id;
end $$;

create function public.set_booking_status(p_booking uuid, p_status public.booking_status, p_note text default '')
returns void language plpgsql security definer set search_path = '' as $$
declare b public.bookings; side text := private.booking_side(p_booking); adm boolean := private.is_admin();
begin
  select * into b from public.bookings where id = p_booking for update;
  if not found or not (adm or side is not null) then raise exception 'not_allowed' using errcode = '42501'; end if;
  if b.status = p_status then raise exception 'status_unchanged'; end if;
  if not (adm
    or (side = 'caregiver' and (b.status, p_status) in (('pending', 'confirmed'), ('pending', 'declined'), ('confirmed', 'active'), ('active', 'completed')))
    or (side = 'seeker' and b.status in ('pending', 'confirmed') and p_status = 'cancelled'))
  then raise exception 'transition_not_allowed' using errcode = '42501'; end if;
  update public.bookings set status = p_status where id = b.id;
  insert into public.booking_events (booking_id, status, actor_name, note) values (b.id, p_status, private.my_name(), coalesce(trim(p_note), ''));
  if side is distinct from 'seeker' then
    insert into public.notifications (recipient_id, booking_id, kind, params) values (b.seeker_id, b.id, 'booking_status', jsonb_build_object('status', p_status, 'actor', private.my_name()));
  end if;
  if side is distinct from 'caregiver' then
    perform private.notify_caregiver(b.caregiver_id, b.id, 'booking_status', jsonb_build_object('status', p_status, 'actor', private.my_name()));
  end if;
end $$;

create function public.record_demo_payment(p_booking uuid, p_method public.payment_method)
returns void language plpgsql security definer set search_path = '' as $$
declare b public.bookings;
begin
  if private.booking_side(p_booking) is distinct from 'seeker' or not private.booking_open(p_booking) then raise exception 'not_allowed' using errcode = '42501'; end if;
  select * into b from public.bookings where id = p_booking;
  update public.payments set method = p_method, recorded_at = now(), reference = 'CC-DEMO-' || b.code,
    status = case when p_method = 'cash' then 'cash_due' else 'paid' end::public.payment_status,
    paid_at = case when p_method = 'cash' then null else now() end
  where booking_id = p_booking and status = 'unpaid';
  if not found then raise exception 'already_recorded'; end if;
  perform private.notify_caregiver(b.caregiver_id, b.id, 'payment_recorded', jsonb_build_object('method', p_method, 'seeker', b.seeker_name, 'recipient', b.recipient_name));
end $$;

create function public.confirm_cash(p_booking uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if private.booking_side(p_booking) is distinct from 'caregiver' then raise exception 'not_allowed' using errcode = '42501'; end if;
  update public.payments set status = 'paid', paid_at = now() where booking_id = p_booking and status = 'cash_due';
  if not found then raise exception 'no_cash_due'; end if;
  insert into public.notifications (recipient_id, booking_id, kind, params)
  select seeker_id, id, 'cash_confirmed', jsonb_build_object('recipient', recipient_name) from public.bookings where id = p_booking;
end $$;

create function public.save_care_plan(p_booking uuid, p_name text, p_age int, p_goals text[], p_note text default '')
returns integer language plpgsql security definer set search_path = '' as $$
declare v integer; me text := private.my_name();
begin
  if private.booking_side(p_booking) is distinct from 'seeker' or not private.booking_open(p_booking) then raise exception 'not_allowed' using errcode = '42501'; end if;
  insert into public.care_plans as p (booking_id, version, recipient_name, recipient_age, goals, updated_by) values (p_booking, 1, trim(p_name), p_age, p_goals, me)
  on conflict (booking_id) do update set version = p.version + 1, recipient_name = excluded.recipient_name, recipient_age = excluded.recipient_age,
    goals = excluded.goals, updated_by = me, updated_at = now(), acknowledged_by = null, acknowledged_at = null
  returning version into v;
  insert into public.care_plan_versions (booking_id, version, goals, note, author_name) values (p_booking, v, p_goals, coalesce(trim(p_note), ''), me);
  return v;
end $$;

-- p_version mencegah pendamping menyetujui versi yang belum sempat dia lihat.
create function public.acknowledge_care_plan(p_booking uuid, p_version int) returns void language plpgsql security definer set search_path = '' as $$
begin
  if private.booking_side(p_booking) is distinct from 'caregiver' then raise exception 'not_allowed' using errcode = '42501'; end if;
  update public.care_plans set acknowledged_by = private.my_name(), acknowledged_at = now() where booking_id = p_booking and version = p_version;
  if not found then raise exception 'plan_changed'; end if;
end $$;

create function public.acknowledge_handover(p_handover uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.handovers set acknowledged_at = now() where id = p_handover and to_caregiver_id = private.my_caregiver_id() and acknowledged_at is null;
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
end $$;

create function public.submit_check(p_kind public.check_kind) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := private.my_caregiver_id();
begin
  if me is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  insert into public.caregiver_checks as c (caregiver_id, kind, status) values (me, p_kind, 'pending')
  on conflict (caregiver_id, kind) do update set status = 'pending', updated_at = now() where c.status in ('none', 'rejected');
end $$;

create function public.review_check(p_caregiver uuid, p_kind public.check_kind, p_ok boolean, p_note text default '') returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'not_allowed' using errcode = '42501'; end if;
  update public.caregiver_checks set status = case when p_ok then 'verified' else 'rejected' end::public.check_status, updated_at = now()
  where caregiver_id = p_caregiver and kind = p_kind and status = 'pending';
  if not found then raise exception 'nothing_to_review'; end if;
  perform private.notify_caregiver(p_caregiver, null, 'check_reviewed', jsonb_build_object('check', p_kind, 'ok', p_ok, 'note', p_note));
end $$;

create function public.review_application(p_caregiver uuid, p_ok boolean, p_note text default '') returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'not_allowed' using errcode = '42501'; end if;
  update public.caregivers set application_status = case when p_ok then 'approved' else 'rejected' end::public.application_status,
    application_note = case when p_ok then '' else p_note end, reviewed_at = now() where id = p_caregiver and application_status = 'pending';
  if not found then raise exception 'nothing_to_review'; end if;
  perform private.notify_caregiver(p_caregiver, null, 'application_reviewed', jsonb_build_object('ok', p_ok, 'note', p_note));
end $$;

create function public.resubmit_application() returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.caregivers set application_status = 'pending', application_note = '', submitted_at = now(), reviewed_at = null
  where id = private.my_caregiver_id() and application_status = 'rejected';
  if not found then raise exception 'not_allowed' using errcode = '42501'; end if;
end $$;

create function public.set_suspended(p_profile uuid, p_caregiver uuid, p_suspended boolean) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() or p_profile = auth.uid() then raise exception 'not_allowed' using errcode = '42501'; end if;
  update public.profiles set suspended_at = case when p_suspended then now() end where id = p_profile;
  update public.caregivers set suspended_at = case when p_suspended then now() end where id = p_caregiver or profile_id = p_profile;
end $$;

-- ============ View rating ============
create view public.caregiver_ratings with (security_invoker = true) as
select c.id as caregiver_id, c.base_reviews + count(f.id) as reviews,
  case when c.base_reviews + count(f.id) = 0 then 0 else
    round((c.base_rating * c.base_reviews + coalesce(sum((f.punctuality + f.communication + f.care + f.compatibility) / 4.0), 0)) / (c.base_reviews + count(f.id)), 1) end as rating,
  case when c.base_reviews + count(f.id) = 0 then 0 else
    round((c.base_accuracy * c.base_reviews + 100.0 * count(f.id) filter (where f.accuracy = 'close')) / (c.base_reviews + count(f.id))) end as accuracy
from public.caregivers c left join public.feedback f on f.caregiver_id = c.id and not f.hidden group by c.id;

-- ============ RLS ============
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop execute format('alter table public.%I enable row level security', t); end loop;
  -- data acuan: semua boleh baca, admin boleh ubah
  foreach t in array array['areas', 'needs', 'categories', 'category_needs'] loop
    execute format('create policy "baca semua" on public.%I for select to anon, authenticated using (true)', t);
    execute format('create policy "admin tambah" on public.%I for insert to authenticated with check ((select private.is_admin()))', t);
    execute format('create policy "admin ubah" on public.%I for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()))', t);
    execute format('create policy "admin hapus" on public.%I for delete to authenticated using ((select private.is_admin()))', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
  end loop;
  -- rincian profil pendamping: ikut terbuka kalau pendampingnya terbuka
  foreach t in array array['caregiver_categories', 'caregiver_skills', 'caregiver_areas', 'caregiver_passports', 'caregiver_checks'] loop
    execute format('create policy "baca publik" on public.%I for select to anon, authenticated using (private.caregiver_public(caregiver_id) or caregiver_id = (select private.my_caregiver_id()) or (select private.is_admin()))', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    if t <> 'caregiver_checks' then
      execute format('create policy "pemilik tambah" on public.%I for insert to authenticated with check (caregiver_id = (select private.my_caregiver_id()))', t);
      execute format('create policy "pemilik ubah" on public.%I for update to authenticated using (caregiver_id = (select private.my_caregiver_id())) with check (caregiver_id = (select private.my_caregiver_id()))', t);
      execute format('create policy "pemilik hapus" on public.%I for delete to authenticated using (caregiver_id = (select private.my_caregiver_id()))', t);
      execute format('grant insert, update, delete on public.%I to authenticated', t);
    end if;
  end loop;
  -- hanya bisa dibaca pihak booking dan admin; penulisannya lewat RPC
  foreach t in array array['booking_events', 'payments'] loop
    execute format('create policy "pihak booking" on public.%I for select to authenticated using (private.booking_side(booking_id) is not null or (select private.is_admin()))', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
  -- isi perawatan: admin tidak ikut membaca, sama seperti versi sekarang
  foreach t in array array['care_plans', 'care_plan_versions', 'daily_reports', 'messages'] loop
    execute format('create policy "pihak booking" on public.%I for select to authenticated using (private.booking_side(booking_id) is not null)', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
  -- milik sendiri
  execute 'create policy "milik sendiri" on public.assessments for all to authenticated using (seeker_id = (select auth.uid())) with check (seeker_id = (select auth.uid()))';
  execute 'create policy "milik sendiri" on public.care_contacts for all to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()))';
  execute 'create policy "milik sendiri" on public.safety_checks for all to authenticated using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()))';
end $$;
grant select, insert, update, delete on public.assessments, public.care_contacts, public.safety_checks to authenticated;

create policy "baca" on public.profiles for select to authenticated using (id = (select auth.uid()) or (select private.is_admin()));
create policy "ubah sendiri" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
grant select on public.profiles to authenticated;
grant update (full_name, phone, area_id, language) on public.profiles to authenticated; -- peran dan status suspend tidak termasuk

create policy "baca publik" on public.caregivers for select to anon, authenticated
  using ((application_status = 'approved' and suspended_at is null) or profile_id = (select auth.uid()) or (select private.is_admin())
    or private.booked_by_me(id));
create policy "daftar" on public.caregivers for insert to authenticated with check (profile_id = (select auth.uid())
  and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'caregiver' and p.suspended_at is null));
create policy "ubah sendiri" on public.caregivers for update to authenticated using (id = (select private.my_caregiver_id())) with check (profile_id = (select auth.uid()));
grant select on public.caregivers to anon, authenticated;
grant insert (profile_id, display_name, photo_url, headline, bio, rate, years_exp, languages, availability) on public.caregivers to authenticated;
grant update (display_name, photo_url, headline, bio, rate, years_exp, languages, availability) on public.caregivers to authenticated;

create policy "pihak booking" on public.bookings for select to authenticated
  using ((seeker_id = (select auth.uid()) and (select private.is_active())) or caregiver_id = (select private.my_caregiver_id()) or (select private.is_admin()));
grant select on public.bookings to authenticated;

create policy "kirim" on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and private.booking_side(booking_id) is not null and private.booking_open(booking_id));
grant insert (booking_id, body) on public.messages to authenticated;

create policy "pendamping tulis" on public.daily_reports for insert to authenticated
  with check (private.booking_side(booking_id) = 'caregiver' and exists (select 1 from public.bookings b where b.id = booking_id and b.status in ('confirmed', 'active')));
create policy "pendamping ubah" on public.daily_reports for update to authenticated using (private.booking_side(booking_id) = 'caregiver')
  with check (private.booking_side(booking_id) = 'caregiver' and exists (select 1 from public.bookings b where b.id = booking_id and b.status in ('confirmed', 'active')));
grant insert, update on public.daily_reports to authenticated;

create policy "baca" on public.handovers for select to authenticated using (private.booking_side(booking_id) = 'seeker' or created_by = (select auth.uid())
  or to_caregiver_id = (select private.my_caregiver_id()) or (to_caregiver_id is null and private.serves_same_person(booking_id)));
create policy "tulis" on public.handovers for insert to authenticated with check (created_by = (select auth.uid()) and private.booking_side(booking_id) is not null and private.booking_open(booking_id));
grant select on public.handovers to authenticated;
grant insert (booking_id, from_caregiver_id, to_caregiver_id, reason, rhythm, works, avoid, health, family, open_items) on public.handovers to authenticated;

create policy "baca" on public.feedback for select to anon, authenticated using (not hidden or (select private.is_admin()) or private.booking_side(booking_id) = 'seeker');
create policy "keluarga tulis" on public.feedback for insert to authenticated with check (private.booking_side(booking_id) = 'seeker'
  and exists (select 1 from public.bookings b where b.id = booking_id and b.status in ('active', 'completed')));
create policy "admin moderasi" on public.feedback for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
grant select on public.feedback to anon, authenticated;
grant insert (booking_id, punctuality, communication, care, compatibility, accuracy, comment) on public.feedback to authenticated;
grant update (hidden) on public.feedback to authenticated;

create policy "baca" on public.complaints for select to authenticated using (reporter_id = (select auth.uid()) or (select private.is_admin()));
create policy "lapor" on public.complaints for insert to authenticated with check (reporter_id = (select auth.uid()) and private.booking_side(booking_id) is not null);
create policy "admin tangani" on public.complaints for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
grant select on public.complaints to authenticated;
grant insert (booking_id, category, severity, body) on public.complaints to authenticated;
grant update (status, resolution) on public.complaints to authenticated;

create policy "baca" on public.notifications for select to authenticated using (recipient_id = (select auth.uid()));
create policy "tandai dibaca" on public.notifications for update to authenticated using (recipient_id = (select auth.uid())) with check (recipient_id = (select auth.uid()));
grant select on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;
grant select on public.caregiver_ratings to anon, authenticated;

-- Hak menjalankan fungsi. Yang di schema private hanya dipakai oleh policy.
revoke execute on all functions in schema public, private from public, anon, authenticated;
grant execute on function private.is_admin(), private.my_caregiver_id(), private.booking_side(uuid), private.caregiver_public(uuid), private.booked_by_me(uuid) to anon, authenticated;
grant execute on function private.is_active(), private.booking_open(uuid), private.serves_same_person(uuid) to authenticated;
grant execute on function public.create_booking, public.set_booking_status, public.record_demo_payment, public.confirm_cash, public.save_care_plan,
  public.acknowledge_care_plan, public.acknowledge_handover, public.submit_check, public.review_check, public.review_application,
  public.resubmit_application, public.set_suspended to authenticated;

-- ============ Foto laporan (bucket privat) dan realtime ============
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-photos', 'report-photos', false, 5242880, '{image/jpeg,image/png,image/webp}');
create policy "foto: pihak booking baca" on storage.objects for select to authenticated
  using (bucket_id = 'report-photos' and exists (select 1 from public.bookings b where b.id::text = (storage.foldername(name))[1] and private.booking_side(b.id) is not null));
create policy "foto: pendamping unggah" on storage.objects for insert to authenticated
  with check (bucket_id = 'report-photos' and exists (select 1 from public.bookings b where b.id::text = (storage.foldername(name))[1] and private.booking_side(b.id) = 'caregiver' and b.status in ('confirmed', 'active')));
alter publication supabase_realtime add table public.messages, public.notifications;
