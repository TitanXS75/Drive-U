# Database Schema & API Specification — DrivePro

## 1. PostgreSQL Schema Overview (Supabase)

All tables reside in `public` schema with **Row-Level Security (RLS) enabled on every table**.

### 1.1 Core Tables

1. **`profiles`** (1:1 with `auth.users`)
   - `id` (`uuid`, PK, FK `auth.users.id`)
   - `role` (`text`: `'customer' | 'driver' | 'admin'`)
   - `full_name` (`text`)
   - `phone` (`text`, unique, E.164 e.g. `+9198XXXXXXXX`)
   - `email` (`text`, nullable)
   - `avatar_url` (`text`, nullable)
   - `is_active` (`boolean`, default `true`)
   - `created_at`, `updated_at` (`timestamptz`)

2. **`drivers`** (1:1 with `profiles` where `role = 'driver'`)
   - `id` (`uuid`, PK, FK `profiles.id`)
   - `approval_status` (`text`: `'pending' | 'approved' | 'rejected' | 'deactivated'`)
   - `rejection_reason` (`text`, nullable)
   - `is_online` (`boolean`, default `false`)
   - `licence_number` (`text`)
   - `licence_expiry` (`date`)
   - `experience_years` (`integer`)
   - `transmission_skills` (`text[]`: e.g. `['manual', 'automatic']`)
   - `home_zone` (`text`, default `'Pune'`)
   - `approved_by` (`uuid`, FK `profiles.id`, nullable)
   - `approved_at` (`timestamptz`, nullable)
   - `created_at`, `updated_at` (`timestamptz`)

3. **`driver_documents`**
   - `id` (`uuid`, PK)
   - `driver_id` (`uuid`, FK `drivers.id`)
   - `doc_type` (`text`: `'licence_front' | 'licence_back' | 'aadhaar_front' | 'aadhaar_back' | 'selfie'`)
   - `storage_path` (`text` — private path in `driver-documents` bucket)
   - `verification_status` (`text`: `'pending' | 'verified' | 'rejected'`)
   - `uploaded_at` (`timestamptz`)

4. **`fare_rules`**
   - `id` (`uuid`, PK)
   - `city` (`text`, default `'Pune'`)
   - `service_type` (`text`: `'driver_for_my_car' | 'showroom_delivery'`)
   - `base_fare_inr` (`numeric(10,2)`)
   - `base_distance_km` (`numeric(6,2)`)
   - `per_km_rate_inr` (`numeric(10,2)`)
   - `round_trip_multiplier` (`numeric(4,2)`, default `1.80`)
   - `showroom_handling_fee_inr` (`numeric(10,2)`, default `0`)
   - `night_surcharge_inr` (`numeric(10,2)`, default `0`)
   - `minimum_fare_inr` (`numeric(10,2)`)
   - `is_active` (`boolean`, default `true`)
   - `updated_by` (`uuid`, FK `profiles.id`, nullable)
   - `updated_at` (`timestamptz`)

5. **`bookings`**
   - `id` (`uuid`, PK)
   - `booking_code` (`text`, unique, e.g., `DP-2026-000142`)
   - `customer_id` (`uuid`, FK `profiles.id`)
   - `driver_id` (`uuid`, FK `drivers.id`, nullable)
   - `service_type` (`text`: `'driver_for_my_car' | 'showroom_delivery'`)
   - `status` (`text` — 9-state lifecycle enum)
   - `trip_type` (`text`: `'one_way' | 'round_trip'`, nullable for showroom)
   - `booking_timing` (`text`: `'immediate' | 'scheduled'`)
   - `scheduled_at` (`timestamptz`, nullable)
   - **Locations**:
     - `pickup_address` (`text`)
     - `pickup_lat` (`double precision`), `pickup_lng` (`double precision`)
     - `destination_address` (`text`)
     - `destination_lat` (`double precision`), `destination_lng` (`double precision`)
     - `estimated_distance_km` (`numeric(8,2)`)
   - **Showroom-specific fields** (nullable for `driver_for_my_car`):
     - `showroom_name` (`text`)
     - `vehicle_make` (`text`)
     - `vehicle_model` (`text`)
     - `vehicle_transmission` (`text`)
     - `vehicle_notes` (`text`)
     - `handover_notes` (`text`)
   - **Customer & Fare**:
     - `customer_notes` (`text`)
     - `estimated_fare_inr` (`numeric(10,2)`)
     - `final_fare_inr` (`numeric(10,2)`, nullable)
     - `fare_snapshot` (`jsonb`)
   - **Collection Tracking (Offline Cash/UPI)**:
     - `payment_status` (`text`: `'unpaid' | 'paid'`)
     - `payment_method` (`text`: `'cash' | 'upi' | 'bank_transfer'`, nullable)
     - `payment_reference` (`text`, nullable)
     - `payment_updated_by` (`uuid`, FK `profiles.id`, nullable)
     - `payment_updated_at` (`timestamptz`, nullable)
   - **Timestamps**: `created_at`, `assigned_at`, `started_at`, `completed_at`, `cancelled_at`, `cancellation_reason`, `cancelled_by`

6. **`booking_photos`** (Showroom delivery photos stored in Cloudinary)
   - `id` (`uuid`, PK)
   - `booking_id` (`uuid`, FK `bookings.id`)
   - `uploaded_by` (`uuid`, FK `profiles.id`)
   - `stage` (`text`: `'collection' | 'delivery'`)
   - `cloudinary_public_id` (`text`)
   - `secure_url` (`text`)
   - `caption` (`text`, nullable)
   - `created_at` (`timestamptz`)

7. **`booking_status_history`** (Immutable audit trail)
   - `id` (`uuid`, PK)
   - `booking_id` (`uuid`, FK `bookings.id`)
   - `from_status` (`text`, nullable)
   - `to_status` (`text`)
   - `changed_by` (`uuid`, FK `profiles.id`)
   - `changed_by_role` (`text`)
   - `note` (`text`, nullable)
   - `created_at` (`timestamptz`)

8. **`device_tokens`** (FCM / APNs push registration)
   - `id` (`uuid`, PK)
   - `user_id` (`uuid`, FK `profiles.id`)
   - `app_type` (`text`: `'client' | 'driver'`)
   - `platform` (`text`: `'ios' | 'android'`)
   - `token` (`text`, unique)
   - `updated_at` (`timestamptz`)

---

## 2. Row-Level Security (RLS) Summary

| Table | Customer | Driver | Admin |
| :--- | :--- | :--- | :--- |
| `profiles` | Read/Update own row (cannot change `role`) | Read/Update own row; read assigned customer basic info | Full read/update |
| `drivers` | Read basic info of assigned driver only | Read own row; update `is_online` (if approved) & profile fields (cannot self-approve) | Full read/update |
| `driver_documents` | No access | Insert/Read own docs | Full read/update verification |
| `fare_rules` | Read active rules | Read active rules | Full CRUD |
| `bookings` | Insert own booking; read own bookings; cancel own pre-trip booking | Read bookings assigned to self; transition status via RPC/Edge Function | Full read/update/assign |
| `booking_photos` | Read photos for own bookings | Insert/Read photos for assigned bookings | Full read |
| `booking_status_history` | Read for own bookings | Read for assigned bookings | Full read |
| `device_tokens` | CRUD own tokens | CRUD own tokens | Read (system) |

---

## 3. Supabase Edge Functions

| Function | Caller | Purpose |
| :--- | :--- | :--- |
| `auth-send-otp` | Client / Driver App | Validates phone, enforces 60s cooldown, dispatches Indian SMS OTP |
| `auth-verify-otp` | Client / Driver App | Verifies OTP, creates/fetches `profiles` + `drivers` row, returns session |
| `booking-transition` | Client / Driver / Admin | Enforces canonical state machine (`ALLOWED_TRANSITIONS`), updates `bookings`, logs `booking_status_history`, triggers FCM push |
| `cloudinary-sign` | Driver App | Issues short-lived signed upload params scoped to assigned `booking_id` |
| `notify-push` | Internal / DB Webhook | Sends FCM HTTP v1 payload to Android & iOS (`device_tokens`) |
