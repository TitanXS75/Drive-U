-- DrivePro Row-Level Security (RLS) Policies & Private Storage Bucket

alter table public.profiles enable row level security;
alter table public.drivers enable row level security;
alter table public.driver_documents enable row level security;
alter table public.fare_rules enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_photos enable row level security;
alter table public.booking_status_history enable row level security;
alter table public.device_tokens enable row level security;

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- PROFILES
create policy "profiles_select_self_or_admin" on public.profiles
  for select using (
    id = auth.uid()
    or public.current_user_role() = 'admin'
    or exists (
      select 1 from public.bookings b
      where (b.customer_id = auth.uid() and b.driver_id = profiles.id)
         or (b.driver_id = auth.uid() and b.customer_id = profiles.id)
    )
  );

create policy "profiles_update_self_no_role_change" on public.profiles
  for update using (id = auth.uid() or public.current_user_role() = 'admin')
  with check (
    public.current_user_role() = 'admin'
    or (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()))
  );

-- DRIVERS
create policy "drivers_select" on public.drivers
  for select using (
    id = auth.uid()
    or public.current_user_role() = 'admin'
    or exists (
      select 1 from public.bookings b
      where b.customer_id = auth.uid() and b.driver_id = drivers.id
    )
  );

create policy "drivers_update_self_restricted" on public.drivers
  for update using (id = auth.uid() or public.current_user_role() = 'admin')
  with check (
    public.current_user_role() = 'admin'
    or (
      id = auth.uid()
      and approval_status = (select approval_status from public.drivers where id = auth.uid())
    )
  );

-- DRIVER DOCUMENTS
create policy "driver_docs_select" on public.driver_documents
  for select using (driver_id = auth.uid() or public.current_user_role() = 'admin');

create policy "driver_docs_insert_self" on public.driver_documents
  for insert with check (driver_id = auth.uid());

-- FARE RULES
create policy "fare_rules_read_all_authenticated" on public.fare_rules
  for select using (auth.role() = 'authenticated');

create policy "fare_rules_admin_write" on public.fare_rules
  for all using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- BOOKINGS
create policy "bookings_select" on public.bookings
  for select using (
    customer_id = auth.uid()
    or driver_id = auth.uid()
    or public.current_user_role() = 'admin'
  );

create policy "bookings_insert_customer" on public.bookings
  for insert with check (
    customer_id = auth.uid()
    and status = 'request_submitted'
    and driver_id is null
  );

create policy "bookings_update_admin" on public.bookings
  for update using (public.current_user_role() = 'admin');

-- BOOKING PHOTOS
create policy "booking_photos_select" on public.booking_photos
  for select using (
    public.current_user_role() = 'admin'
    or exists (
      select 1 from public.bookings b
      where b.id = booking_photos.booking_id
        and (b.customer_id = auth.uid() or b.driver_id = auth.uid())
    )
  );

create policy "booking_photos_insert_assigned_driver" on public.booking_photos
  for insert with check (
    uploaded_by = auth.uid()
    and exists (
      select 1 from public.bookings b
      where b.id = booking_photos.booking_id and b.driver_id = auth.uid()
    )
  );

-- BOOKING STATUS HISTORY
create policy "booking_history_select" on public.booking_status_history
  for select using (
    public.current_user_role() = 'admin'
    or exists (
      select 1 from public.bookings b
      where b.id = booking_status_history.booking_id
        and (b.customer_id = auth.uid() or b.driver_id = auth.uid())
    )
  );

-- DEVICE TOKENS
create policy "device_tokens_own" on public.device_tokens
  for all using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Private Storage Bucket for Driver KYC Documents
insert into storage.buckets (id, name, public)
values ('driver-documents', 'driver-documents', false)
on conflict (id) do nothing;

create policy "driver_documents_storage_read" on storage.objects
  for select using (
    bucket_id = 'driver-documents'
    and (
      public.current_user_role() = 'admin'
      or (storage.foldername(name))[1] = auth.uid()::text
    )
  );

create policy "driver_documents_storage_upload" on storage.objects
  for insert with check (
    bucket_id = 'driver-documents'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
