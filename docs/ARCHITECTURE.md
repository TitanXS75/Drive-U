# System Architecture — DrivePro

## 1. High-Level Architecture

All three client applications share **one Supabase backend** (`PostgreSQL`, `Auth`, `Storage`, `Realtime`, `Edge Functions`) plus specialized external integrations for maps, SMS OTP, vehicle photos, and push notifications.

```text
┌───────────────────────────┐   ┌───────────────────────────┐   ┌───────────────────────────┐
│   Customer App (iOS/And)  │   │    Driver App (iOS/And)   │   │   Admin Website (Web)     │
│   app-client (Expo TS)    │   │   app-driver (Expo TS)    │   │   website (React + Vite)  │
└─────────────┬─────────────┘   └─────────────┬─────────────┘   └─────────────┬─────────────┘
              │                               │                               │
              └───────────────────────────────┼───────────────────────────────┘
                                              │ HTTPS / WSS (Supabase JS SDK)
                                              ▼
                       ┌──────────────────────────────────────────────┐
                       │              SUPABASE PLATFORM               │
                       │  • PostgreSQL + Row-Level Security (RLS)     │
                       │  • Auth (JWT + Role Claims)                  │
                       │  • Realtime (Booking & Driver Status)        │
                       │  • Storage (Private: driver-documents)       │
                       │  • Edge Functions (Deno TypeScript)          │
                       └───────┬──────────────────┬───────────┬───────┘
                               │                  │           │
           ┌───────────────────┘                  │           └──────────────────┐
           ▼                                      ▼                              ▼
┌─────────────────────┐               ┌─────────────────────┐        ┌─────────────────────┐
│   SMS OTP Provider  │               │   FCM + Apple APNs  │        │     Cloudinary      │
│  (MSG91 / 2Factor)  │               │ (Push Notifications)│        │  (Vehicle Photos)   │
└─────────────────────┘               └─────────────────────┘        └─────────────────────┘

Direct Client APIs (Key-Restricted):
• Google Maps Platform (Places Autocomplete, Geocoding, Routes/Distance Matrix)
• Cloudinary Signed Direct Upload (signature issued by Supabase Edge Function)
```

---

## 2. Core Data Flows

### 2.1 Mobile OTP Authentication (Customer & Driver)
1. User enters `+91` phone number in `app-client` or `app-driver`.
2. App calls Supabase Edge Function `auth-send-otp` (enforces 60s cooldown & rate limits).
3. Edge Function sends OTP via Indian DLT-compliant SMS provider (MSG91 / 2Factor) or Supabase Phone Auth hook, storing hashed OTP with expiry.
4. User submits 6-digit OTP → Edge Function `auth-verify-otp` verifies code, creates/updates `profiles` row with explicit role (`customer` or `driver`), and issues a Supabase Auth session.
5. **Security Rule**: Driver and Customer roles cannot self-escalate to `admin`. Admin accounts are provisioned via secure seed/SQL or admin invite only.

### 2.2 Booking Creation & Manual Dispatch
1. Customer selects service (`driver_for_my_car` or `showroom_delivery`), enters addresses (using Google Places session tokens), and requests route distance.
2. App computes estimated fare locally using `@drivepro/shared` and active rules fetched from `fare_rules` table; Edge Function / DB trigger validates fare snapshot on insert.
3. Booking is inserted with `status = 'request_submitted'` and logged in `booking_status_history`.
4. Admin Website receives real-time update via **Supabase Realtime** subscription on `bookings`.
5. Admin assigns an `approved` + `is_online = true` driver → calls Edge Function `booking-transition` (or validated RPC) updating status to `driver_assigned` and dispatching push notification (FCM/APNs) to the assigned driver.

### 2.3 Showroom Vehicle Photo Capture (Driver → Cloudinary → Supabase)
1. At `arrived` (collection) and before `trip_completed` (delivery), `app-driver` prompts for mandatory photos (minimum 2–4 angles recommended, compressed client-side).
2. `app-driver` requests a short-lived signed upload payload from Edge Function `cloudinary-sign`.
3. `app-driver` uploads compressed JPEGs directly to Cloudinary folder `drivepro/bookings/{booking_id}/{stage}` (`collection` or `delivery`).
4. Metadata (`secure_url`, `public_id`, `stage`, `captured_at`) is saved in `booking_photos` table in Supabase.
5. Admin Website and Customer App read the `secure_url` values from `booking_photos`.

### 2.4 Push Notifications (Android & iOS)
- Both `app-client` and `app-driver` register their device token (`expo-notifications` / `@react-native-firebase/messaging`) into `device_tokens` table (`platform: 'ios' | 'android'`).
- Whenever `booking_status_history` inserts a new state (or Admin assigns a driver), an Edge Function triggers **Firebase Cloud Messaging (HTTP v1 API)**, which delivers to Android directly and to iOS via **APNs**.

---

## 3. Shared Code Strategy (`packages/shared`)

To eliminate drift between the 3 apps and Edge Functions, `@drivepro/shared` owns:
- **Brand config** (`BRAND_NAME`, support phone, default city/currency)
- **Domain enums & state machine** (`ServiceType`, `BookingStatus`, `ALLOWED_TRANSITIONS`, `isValidTransition`)
- **Fare calculation engine** (`calculateEstimatedFare(rules, input)`)
- **Zod validation schemas** (Booking payloads, Driver document metadata, Fare rule edits)
- **TypeScript database interfaces** mirroring `supabase/migrations`

---

## 4. Platform-Specific Considerations (iOS & Android)

| Concern | Android | iOS |
| :--- | :--- | :--- |
| **Push Notifications** | FCM server key / service account | APNs `.p8` key uploaded to Firebase + `aps-environment` entitlement |
| **Location / Maps** | Google Maps SDK (`ACCESS_FINE_LOCATION`) | Apple Maps or Google Maps (`NSLocationWhenInUseUsageDescription`) |
| **Camera & Photos** | `CAMERA`, `READ_MEDIA_IMAGES` | `NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription` |
| **Phone Dialer** | `tel:+91...` via `Linking.openURL` | `tel:+91...` via `Linking.openURL` (`LSApplicationQueriesSchemes: ["tel"]`) |
| **Build & Signing** | EAS Build (`apk` / `aab`), Play App Signing | EAS Build (`ipa`), Apple Developer Certificates & Provisioning Profiles |
