# DrivePro — Complete Start-to-End Build Plan (From DriveU Partner Reference)

This playbook defines the end-to-end execution plan for turning our reverse-engineering dossier in [reference/driveu-partner/](file:///d:/Drive%20U/reference/driveu-partner/README.md) into **100% original** production features inside **DrivePro** (`app-driver/`, `app-client/`, `website/`, `packages/`, `supabase/`), aligned with [docs/PRD.md](file:///d:/Drive%20U/docs/PRD.md).

> **Direct App Mapping (`DriveU Partner` = `app-driver/`):**
> `DriveU Partner.apk` ([reference/driveu-partner/](file:///d:/Drive%20U/reference/driveu-partner/README.md)) is the **Driver Partner** application and maps **1:1 to [`app-driver/`](file:///d:/Drive%20U/app-driver/)**. All driver-side screens, onboarding/KYC gates, duty toggles, booking cards, checklists, audio alerts, and trip flows extracted from this reference are used to build **`app-driver/`** (with `supabase/`, `packages/`, `website/`, and `app-client/` providing the supporting backend, dispatch, and customer side).

> **Clean-Room Rule:** `reference/` is **read-only research input**. Never copy proprietary strings, keys, logos, audio files, or decompiled code. Every component, schema, API route, sound cue, and UI screen in DrivePro must be written originally for our Expo + Supabase + Vite stack.

---

## Architecture Translation: DriveU Partner → DrivePro

| Layer | DriveU Partner (Reference) | DrivePro (Our Stack) |
| :--- | :--- | :--- |
| **Mobile Apps** | Brownfield Native Kotlin/Compose + React Native (Hermes v96) | Unified **Expo / React Native** (`app-driver/`, `app-client/`) with TypeScript |
| **Backend & DB** | Custom REST (`api.driveu.in`) + Room + DataStore | **Supabase** (Postgres + RLS + Auth + Storage + Edge Functions + Realtime) |
| **Shared Logic** | Duplicated native/JS models | Monorepo **`packages/`** (shared types, Zod schemas, fare calculator, status state machine) |
| **Admin Dispatch** | Internal ops portal | **`website/`** (React + Vite Admin Dashboard) |
| **OTA Updates** | Juspay Airborne | **EAS Update** (`eas.json`) |
| **Payments** | Juspay HyperSDK (Cashfree/YesBiz) + Razorpay | **MVP:** Cash / UPI offline ledger · **Phase 2+:** Razorpay / Cashfree |
| **Analytics** | PostHog + Firebase | **MVP:** Supabase audit logs + FCM · **Phase 2+:** PostHog |

---

## Phase 0 — Reference Mapping & Feature Matrix (Pre-Build)

**Goal:** Lock down which DriveU patterns enter **MVP (v1.0)** vs **Phase 2+**, and document screen-by-screen specs.

1. **Populate `reference/feature-matrix/`:**
   - Map every DriveU Partner capability from [03-screens-and-user-flows.md](file:///d:/Drive%20U/reference/driveu-partner/03-screens-and-user-flows.md) against `docs/PRD.md`:
     - **Adopt in MVP (v1.0):** Driver OTP onboarding, KYC document upload & verification gate, Online/Offline duty toggle, Immediate vs Scheduled booking cards, Accept/Reject modal, Step-by-step trip status progression, Native dialer + Google/Apple Maps deep-link, Showroom vehicle collection/delivery photo capture, Driver job history & cash/UPI collection status.
     - **Defer to Phase 2+:** Continuous background GPS (`LocationUpdateService`), Floating overlay bubble (`FloatingBubbleService`), Full-screen lock-screen incoming alert (`IncomingReceiver`), Demand Heatmap (`HeatMapActivity`), Dummy Booking Simulator (`DummyBookingFlow`), Auto-checkout countdown (`AutoCheckoutConfirm`), Instant Wallet Withdrawal (`WithdrawMoneyActivity`), In-app chat (`DUDriverChatActivity`), Audio health alerts (`gps.mp3`/`battery.mp3`), and In-app surveys.
2. **Populate `reference/ui-flows/`:**
   - Write screen-by-screen flow diagrams and field checklists for:
     - `driver-onboarding-and-kyc.md` (inspired by `MyDocumentsActivity`, `DriverPreferredLocationActivity`, `BgvVerificationStatus`)
     - `driver-duty-and-booking-lifecycle.md` (inspired by `BookingList`, `BookingTile`, `BookingDetailsActivity`, `CheckOutHandlePopUp`, `CashAmountPopup`)
     - `showroom-delivery-checklist.md` (inspired by `UploadChecklistService` + DrivePro's Showroom Delivery photo handover)

---

## Phase 1 — Unified Data Model & Backend Foundation (`supabase/` + `packages/`)

**Goal:** Build the single source of truth before touching UI screens.

1. **Shared Domain Package (`packages/`):**
   - Canonical **9-state Booking Lifecycle** state machine & transition validator.
   - Pune **Fare Calculator** (`base_fare`, `per_km_rate`, `round_trip_multiplier`, `night_surcharge`, `minimum_fare`, `showroom_handling_fee`).
   - Zod schemas for Driver Profile, KYC Docs, Booking (`Driver for My Car` vs `Showroom Delivery`), and Collection Ledger.
2. **Supabase Schema & RLS (`supabase/migrations/`):**
   - Tables: `users`, `driver_profiles` (approval status, Pune preferred zone, transmission proficiency, online toggle), `driver_documents` (private Storage paths), `bookings`, `booking_status_logs`, `booking_photos` (showroom collection & delivery), `fare_rules`, `payment_ledger`.
   - Strict Row-Level Security: drivers only see assigned/available jobs and their own docs; customers only see their own bookings; admins have full operational access.
   - Edge Functions / Triggers: FCM push dispatch on booking assignment and every status change.

---

## Phase 2 — DrivePro MVP Mobile & Web Build (v1.0)

### Step 2A: Driver App (`app-driver/`) — Inspired by DriveU Partner's Operational Clarity
1. **Auth & Onboarding Gate:**
   - `+91` Mobile OTP login → Profile form (name, Pune zone, experience, Manual/Automatic).
   - Document Upload screen (Driving Licence Front/Back, Aadhaar/ID) with client-side compression → Private Supabase Storage.
   - **Verification Gate Screen** (inspired by `BgvVerificationStatus` / `DocumentVerification`): clear `Pending` / `Rejected (with reason)` / `Deactivated` states blocking the Online toggle.
2. **Home & Duty Switch:**
   - Prominent **Online / Offline** toggle (only active when `approved`).
   - Active/Assigned Job Banner + Quick Stats (Today's Jobs, Pending Collections).
3. **Job Assignment & Accept/Reject Flow:**
   - Push notification + In-app Alert Modal (inspired by `BookingTile` + `ConfirmCancellationPopup`).
   - Full **Booking Detail Screen** (service type badge: `Driver for My Car` vs `Showroom Delivery`, addresses, scheduled time, vehicle info, customer notes, estimated fare).
   - **Accept** or **Reject** (with reason → returns booking to Admin dispatch queue).
4. **Trip Execution & Showroom Handover:**
   - **Driver for My Car:** Stepper buttons (`Accepted` → `On the Way` → `Arrived` → `Started` → `Completed`) + one-tap **Call Customer** (`tel:`) + **Navigate** (Google/Apple Maps URL).
   - **Showroom Delivery:** Adds mandatory **Collection Photos** step (`Vehicle Collected`) and **Delivery Photos + Handover Notes** step (`Completed / Delivered`) with client-side compression.
5. **Job History & Collection Status:**
   - Past trips list with Cash/UPI Paid/Unpaid badge.

### Step 2B: Customer App (`app-client/`)
1. Mobile OTP auth + persistent `expo-secure-store` session.
2. Dual-card Service Selection Home (**Driver for My Car** vs **New Vehicle Showroom Delivery**) + active booking banner.
3. Booking Forms with Google Places pickup/drop, trip type, immediate/scheduled picker, and live Pune fare estimate.
4. Real-time 9-state status timeline, assigned driver card with `tel:` call button, cancellation flow, and showroom photo viewer.

### Step 2C: Admin Dispatch Portal (`website/`)
1. Admin-only login (`role = 'admin'`).
2. KPI Dashboard (Total/Approved/Pending Drivers, Active Bookings, Completed Today, Unpaid Collections).
3. **Driver Approval Queue:** Inspect private licence/ID images via short-lived signed URLs; Approve, Reject with reason, or Deactivate.
4. **Manual Dispatch Board:** View `REQUEST_SUBMITTED` bookings, filter Approved + Online drivers, assign/reassign with 1 click.
5. **Fare Rules & Payment Ledger:** Live-edit Pune fare rules; mark completed bookings `Paid` / `Unpaid` (Cash/UPI/Bank Transfer).

---

## Phase 3 — Phase 2+ Enhancements (High-Impact DriveU Patterns)

Once v1.0 is live and validated in Pune, selectively adopt DriveU Partner's advanced operational features:

| Priority | Feature (from DriveU Reference) | How We Implement in DrivePro |
| :--- | :--- | :--- |
| **P1** | **Dummy Booking Simulator** (`DummyBookingFlow`) | Interactive sandbox trip in `app-driver` onboarding so new drivers practice accepting/completing a job before going live. |
| **P1** | **Audio Road Alerts** (`start_trip.mp3`, `gps.mp3`, `battery.mp3`) | Original Expo AV sound cues when a new job arrives, GPS drops, or trip state changes while driving. |
| **P1** | **Online Payments & Driver Wallet** (`WithdrawMoneyActivity`, Juspay/Razorpay) | Razorpay / Cashfree UPI checkout in `app-client` + Driver earnings ledger & payout requests in `app-driver`. |
| **P2** | **Live Background GPS & Auto-Dispatch** (`LocationUpdateService`) | `expo-location` + `expo-task-manager` foreground service streaming driver coordinates to Supabase Realtime. |
| **P2** | **Demand Heatmap & Preferred Zones** (`HeatMapActivity`, `preferredZones`) | Pune demand zone polygons on `react-native-maps` + multi-zone driver preferences. |
| **P2** | **Device Health Guardrails & Auto-Checkout** (`EssentialServicesMonitor`, `AutoCheckoutConfirm`) | Pre-duty check (GPS on, internet reachable, battery > threshold) + inactivity auto-offline countdown. |
| **P3** | **Floating Overlay Bubble & Full-Screen Alert** (`FloatingBubbleService`, `IncomingReceiver`) | Custom Expo Config Plugin / Android native module for lock-screen job alerts and Maps overlay bubble. |

---

## Phase 4 — Verification, Hardening & Launch Checklist

1. **Security & Privacy Audit:**
   - Verify no proprietary DriveU URLs, keys, or assets exist anywhere outside `reference/`.
   - Confirm Supabase RLS policies block cross-user reads/writes and Storage signed URLs expire quickly.
2. **End-to-End Testing:**
   - Test full `Driver for My Car` and `Showroom Delivery` lifecycles across `app-client` → `website` (Admin) → `app-driver`.
   - Test offline/poor-network resilience on Android during photo uploads and status transitions.
3. **Store & Production Readiness:**
   - Configure `eas.json` production profiles for `app-client` and `app-driver` (Android AAB + iOS IPA).
   - Verify Android permissions rationale (Camera, Notifications, Location) for Play Store compliance.
