-- ============================================================
-- Pawday Grooming — Supabase Schema
-- Run this in the Supabase SQL Editor (in order)
-- ============================================================

-- Required for the exclusion constraint
create extension if not exists btree_gist;

-- 1. Services
create table public.services (
  id          uuid        primary key default gen_random_uuid(),
  name        text        not null,
  duration    int         not null, -- minutes
  price_cents int         not null, -- cents to avoid float math
  sort_order  smallint    not null default 0,
  active      boolean     not null default true
);

-- 2. Groomers (resources)
create table public.groomers (
  id     uuid    primary key default gen_random_uuid(),
  name   text    not null,
  active boolean not null default true
);

-- 3. Business hours (one row per day-of-week, 0=Sun..6=Sat)
create table public.business_hours (
  id          uuid     primary key default gen_random_uuid(),
  day_of_week smallint not null check (day_of_week between 0 and 6),
  open_time   time,
  close_time  time,
  is_closed   boolean  not null default false,
  unique (day_of_week)
);

-- 4. Appointments
create table public.appointments (
  id             uuid        primary key default gen_random_uuid(),
  booking_ref    text        not null unique default upper(substring(gen_random_uuid()::text, 1, 8)),
  service_id     uuid        not null references public.services(id),
  groomer_id     uuid        not null references public.groomers(id),
  customer_name  text        not null,
  customer_email text        not null,
  customer_phone text        not null,
  dog_name       text        not null,
  dog_breed      text,
  notes          text,
  starts_at      timestamptz not null,
  ends_at        timestamptz not null,
  status         text        not null default 'confirmed'
                             check (status in ('confirmed','cancelled','completed')),
  created_at     timestamptz not null default now(),
  -- Prevent double-booking: one groomer cannot have overlapping appointments
  exclude using gist (
    groomer_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  )
);

-- Indexes for availability queries
create index idx_appointments_groomer_range
  on public.appointments using gist (groomer_id, tstzrange(starts_at, ends_at, '[)'));

create index idx_appointments_starts_at
  on public.appointments (starts_at);

-- ============================================================
-- SEED DATA
-- ============================================================

insert into public.services (name, duration, price_cents, sort_order) values
  ('Nail Trim',    30,  2000, 1),
  ('Bath & Brush', 60,  5500, 2),
  ('Full Groom',   90,  8500, 3),
  ('Puppy Groom',  120, 9500, 4);

insert into public.groomers (name) values
  ('Groomer A'),
  ('Groomer B');

insert into public.business_hours (day_of_week, open_time, close_time, is_closed) values
  (0, null, null, true),            -- Sunday: closed
  (1, '09:00', '17:00', false),     -- Monday
  (2, '09:00', '17:00', false),     -- Tuesday
  (3, '09:00', '17:00', false),     -- Wednesday
  (4, '09:00', '17:00', false),     -- Thursday
  (5, '09:00', '17:00', false),     -- Friday
  (6, '09:00', '14:00', false);     -- Saturday

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.services       enable row level security;
alter table public.groomers        enable row level security;
alter table public.business_hours  enable row level security;
alter table public.appointments    enable row level security;

-- Services: public read
create policy "Public can read services"
  on public.services for select
  using (active = true);

-- Groomers: public read (needed for slot availability logic)
create policy "Public can read active groomers"
  on public.groomers for select
  using (active = true);

-- Business hours: public read
create policy "Public can read business hours"
  on public.business_hours for select
  using (true);

-- Appointments: anonymous users may INSERT only
create policy "Anyone can book"
  on public.appointments for insert
  with check (true);

-- Admins (authenticated users) get full read/update access
create policy "Admins can read all appointments"
  on public.appointments for select
  using (auth.role() = 'authenticated');

create policy "Admins can update appointments"
  on public.appointments for update
  using (auth.role() = 'authenticated');

-- Allow the API to select appointments for availability checking
-- (anon users need to read appointments to compute available slots)
create policy "Anyone can read appointments for availability"
  on public.appointments for select
  using (true);
