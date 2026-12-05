-- DrivePro Initial PostgreSQL Schema
-- Covers: Profiles, Drivers, Driver Documents, Fare Rules, Bookings, Booking Photos, Status History, Device Tokens

create extension if not exists "pgcrypto";

-- Sequence for human-friendly booking codes (DP-2026-000001)
create sequence if not exists public.booking_code_seq start 1;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('customer', 'driver', 'admin')),
  full_name text not null default '',
  phone text not null unique,
  email text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.drivers (
  id uuid primary key references public.profiles(id) on delete cascade,
  approval_status text not null default 'pending'
    check (approval_status in ('pending', 'approved', 'rejected', 'deactivated')),
  rejection_reason text,
  is_online boolean not null default false,
  licence_number text not null default '',
  licence_expiry date,
  experience_years integer not null default 0,
  transmission_skills text[] not null default array['manual']::text[],
  home_zone text not null default 'Pune',
  approved_by uuid references public.profiles(id),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.driver_documents (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.drivers(id) on delete cascade,
  doc_type text not null check (doc_type in ('licence_front', 'licence_back', 'aadhaar_front', 'aadhaar_back', 'selfie')),
  storage_path text not null,
  verification_status text not null default 'pending'
    check (verification_status in ('pending', 'verified', 'rejected')),
  uploaded_at timestamptz not null default now()
);

create table if not exists public.fare_rules (
  id uuid primary key default gen_random_uuid(),
  city text not null default 'Pune',
  service_type text not null check (service_type in ('driver_for_my_car', 'showroom_delivery')),
  base_fare_inr numeric(10, 2) not null,
  base_distance_km numeric(6, 2) not null default 10,
  per_km_rate_inr numeric(10, 2) not null,
  round_trip_multiplier numeric(4, 2) not null default 1.80,
  showroom_handling_fee_inr numeric(10, 2) not null default 0,
  night_surcharge_inr numeric(10, 2) not null default 0,
  minimum_fare_inr numeric(10, 2) not null,
  is_active boolean not null default true,
  updated_by uuid references public.profiles(id),
  updated_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique default (
    'DP-' || extract(year from now())::int::text || '-' || lpad(nextval('public.booking_code_seq')::text, 6, '0')
  ),
  customer_id uuid not null references public.profiles(id),
  driver_id uuid references public.drivers(id),
  service_type text not null check (service_type in ('driver_for_my_car', 'showroom_delivery')),
  status text not null default 'request_submitted' check (
    status in (
      'request_submitted',
      'driver_assigned',
      'driver_accepted',
      'driver_on_the_way',
      'driver_arrived',
      'vehicle_collected',
      'trip_started',
      'trip_completed',
      'cancelled'
    )
  ),
  trip_type text check (trip_type in ('one_way', 'round_trip')),
  booking_timing text not null default 'immediate' check (booking_timing in ('immediate', 'scheduled')),
  scheduled_at timestamptz,
  pickup_address text not null,
  pickup_lat double precision,
  pickup_lng double precision,
  destination_address text not null,
  destination_lat double precision,
  destination_lng double precision,
  estimated_distance_km numeric(8, 2) not null default 0,
  showroom_name text,
  vehicle_make text,
  vehicle_model text,
  vehicle_transmission text,
  vehicle_notes text,
  handover_notes text,
  customer_notes text,
  estimated_fare_inr numeric(10, 2) not null,
  final_fare_inr numeric(10, 2),
  fare_snapshot jsonb not null default '{}'::jsonb,
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid')),
  payment_method text check (payment_method in ('cash', 'upi', 'bank_transfer')),
  payment_reference text,
  payment_updated_by uuid references public.profiles(id),
  payment_updated_at timestamptz,
  created_at timestamptz not null default now(),
  assigned_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  cancellation_reason text,
  cancelled_by uuid references public.profiles(id)
);

create table if not exists public.booking_photos (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  uploaded_by uuid not null references public.profiles(id),
  stage text not null check (stage in ('collection', 'delivery')),
  cloudinary_public_id text not null,
  secure_url text not null,
  caption text,
  created_at timestamptz not null default now()
);

create table if not exists public.booking_status_history (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  from_status text,
  to_status text not null,
  changed_by uuid not null references public.profiles(id),
  changed_by_role text not null,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.device_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  app_type text not null check (app_type in ('client', 'driver')),
  platform text not null check (platform in ('ios', 'android')),
  token text not null unique,
  updated_at timestamptz not null default now()
);

-- Indexes for core admin & app queries
create index if not exists idx_bookings_customer_created on public.bookings(customer_id, created_at desc);
create index if not exists idx_bookings_driver_status on public.bookings(driver_id, status);
create index if not exists idx_bookings_status_created on public.bookings(status, created_at desc);
create index if not exists idx_drivers_approval_online on public.drivers(approval_status, is_online);
create index if not exists idx_booking_photos_booking on public.booking_photos(booking_id, stage);
create index if not exists idx_booking_history_booking on public.booking_status_history(booking_id, created_at asc);

-- Updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger trg_drivers_updated_at before update on public.drivers
  for each row execute function public.set_updated_at();

create trigger trg_fare_rules_updated_at before update on public.fare_rules
  for each row execute function public.set_updated_at();

-- Enable Realtime on bookings and drivers for live dispatch & status tracking
alter publication supabase_realtime add table public.bookings;
alter publication supabase_realtime add table public.drivers;
