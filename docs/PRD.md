# Product Requirements Document (PRD) — DrivePro MVP

**Version:** 1.2 (iOS + Android + Admin Web)
**Target Launch Market:** Pune, Maharashtra, India
**Business Model:** Client-operated driver-on-demand & showroom vehicle delivery platform

---

## 1. Product Vision & Boundaries

### 1.1 What DrivePro Is
A three-deliverable software platform enabling a Pune-based operator to run two professional-driver services using one unified backend:
1. **Driver for My Car**: A vetted driver travels to the customer's pickup location and drives the customer's personal car (one-way or round trip; immediate or scheduled).
2. **New Vehicle Showroom Delivery**: A vetted driver collects a newly purchased car from a showroom, photographs it at collection, drives it to the customer's address, photographs it at delivery, and records handover notes.

### 1.2 Explicit MVP Scope Boundaries (Out of Scope)
To ship reliably within MVP constraints, the following are **excluded** from v1.0 and deferred to Phase 2+:
- Live continuous GPS map tracking (driver shares milestone status updates instead)
- Automated driver matching/dispatch (admin manually assigns & reassigns approved drivers)
- Online payment gateway (Razorpay/Stripe) — payments are collected via Cash/UPI outside the app and marked Paid/Unpaid in Admin
- Paid KYC/background-check APIs (admin manually reviews uploaded driving licence & ID documents)
- Masked/VoIP calling and in-app chat (native phone dialer is used via `tel:` links)
- Dealership ERP integrations, digital signatures, and automated damage-scoring AI

---

## 2. User Personas & Roles

| Role | Primary Interface | Core Responsibilities |
| :--- | :--- | :--- |
| **Customer** | `app-client` (iOS & Android) | Register/login via mobile OTP, choose service type, submit booking with fare estimate, track status, call assigned driver, view history & showroom photos, request cancellation. |
| **Driver** | `app-driver` (iOS & Android) | Register, upload licence & ID docs, wait for admin approval, toggle Online/Offline, accept/reject assigned bookings, update trip lifecycle statuses, capture collection/delivery photos. |
| **Admin / Operator** | `website` (Web) | Approve/reject/deactivate drivers, monitor dashboard metrics, manually assign/reassign drivers, inspect showroom photos, configure Pune fare rules, record Cash/UPI collections. |

---

## 3. Functional Requirements

### 3.1 Customer App (`app-client` — iOS & Android)
1. **Authentication & Profile**
   - Mobile number entry (`+91`) + 6-digit SMS OTP verification (with resend cooldown).
   - Basic profile: full name, mobile number (read-only), optional email/emergency contact.
   - Persistent session with secure token storage (`expo-secure-store`) and logout.
2. **Service Selection Home**
   - Two distinct, prominent entry cards:
     - **Driver for My Car**
     - **New Vehicle Showroom Delivery**
   - Active booking quick-banner if an ongoing trip exists.
3. **Booking Form A — Driver for My Car**
   - Pickup address (Google Places autocomplete / map pin)
   - Destination address
   - Trip type: `One-way` or `Round trip`
   - Timing: `Immediate` or `Scheduled` (date + time picker, minimum lead time configurable)
   - Optional notes (e.g., transmission type: Manual / Automatic, parking gate info)
   - Live **Estimated Fare** calculated from active Pune fare rules before submission
4. **Booking Form B — New Vehicle Showroom Delivery**
   - Showroom name & showroom address/location
   - Customer delivery address
   - Vehicle make, model, and basic details (transmission, fuel type/variant, temporary/chassis reference if any)
   - Preferred delivery date & time
   - Instructions/notes (e.g., showroom contact person)
   - Live **Estimated Fare** breakdown
5. **Booking Tracking & Communication**
   - Real-time status timeline matching the 9-state lifecycle (Section 4).
   - Assigned driver card: name, phone number, photo/badge, and **Call Driver** button (opens native dialer).
   - Cancellation request flow (subject to owner-configured cancellation policy).
   - Push notifications (FCM on Android, APNs via FCM on iOS) for assignment and every status transition.
6. **Booking History & Photos**
   - Past completed and cancelled bookings split or badged by service type.
   - View showroom collection & delivery photos on completed showroom deliveries.

### 3.2 Driver App (`app-driver` — iOS & Android)
1. **Onboarding & Document Verification**
   - Mobile OTP login + driver profile form (full name, city/zone in Pune, years of experience, automatic/manual car proficiency).
   - Driving licence number + expiry date + document uploads (Licence Front/Back, Aadhaar/ID) stored privately in Supabase Storage.
   - Verification Gate: Pending/Rejected/Deactivated drivers see clear status screen and cannot go Online or receive jobs.
2. **Availability Switch**
   - Online / Offline toggle (only enabled for `approved` drivers).
3. **Job Queue & Accept/Reject**
   - Receive push notification + in-app alert when Admin assigns a booking.
   - View full booking card (service type, pickup/showroom address, destination/delivery address, scheduled time, vehicle details, customer notes, estimated fare).
   - **Accept** or **Reject** (with optional rejection reason; rejection returns booking to `REQUEST_SUBMITTED` / Admin queue for reassignment).
4. **Trip Execution — Driver for My Car**
   - Status progression buttons: `Accepted` → `On the Way` → `Arrived` → `Started` → `Completed`.
   - One-tap **Call Customer** via native dialer and **Navigate** (opens Google Maps / Apple Maps).
5. **Trip Execution — New Vehicle Showroom Delivery**
   - View showroom details, vehicle make/model, and delivery instructions.
   - Status progression: `Accepted` → `On the Way` → `Arrived` → **Confirm Vehicle Collected + Capture Collection Photos** (`Vehicle Collected`) → `Started` → **Capture Delivery Photos + Handover Notes + Mark Delivered** (`Completed / Delivered`).
   - Camera/gallery capture with client-side image compression before uploading to Cloudinary.
6. **Driver History**
   - List of accepted, active, and completed jobs with basic details and collection status.

### 3.3 Admin Website (`website` — Web)
1. **Admin Authentication**
   - Email + password login restricted to users with `role = 'admin'` enforced at database RLS and route level.
2. **Operational Dashboard**
   - KPI cards: Total Customers, Total Drivers, Approved Drivers, Pending Approvals, Active Bookings, Completed Today, Cancelled, Unpaid Collections.
3. **Driver Management**
   - Filterable table (`Pending`, `Approved`, `Rejected`, `Deactivated`, `Online`).
   - Inspect uploaded licence/ID images via short-lived signed URLs from private Supabase Storage.
   - Actions: Approve, Reject (with reason), Deactivate/Reactivate, view driver job history.
4. **Customer Management**
   - Searchable customer list with contact info and booking history.
5. **Booking & Dispatch Management**
   - Real-time booking board segmented by status and service type (`Driver for My Car` vs `Showroom Delivery`).
   - Full detail drawer: addresses, vehicle details, timestamps, status audit log, and **Collection & Delivery Photos** viewer.
   - **Manual Assign / Reassign Driver**: pick from Approved + Online drivers, showing active job count.
   - Admin override: update booking notes or cancel booking with reason.
6. **Fare Rules Management**
   - Configure Pune fare rules per service type (`base_fare`, `per_km_rate`, `round_trip_multiplier`, `night_surcharge`, `minimum_fare`, `showroom_handling_fee`).
   - Changes immediately reflect in Customer App fare estimates.
7. **Payment & Collection Ledger**
   - Mark completed bookings `Paid` or `Unpaid`.
   - Record collection method (`Cash`, `UPI`, `Bank Transfer`), reference note, and collected-by timestamp.

---

## 4. Canonical Booking Status Lifecycle

| Status Key | Display Label | Set By | Applies To | Next Allowed States |
| :--- | :--- | :--- | :--- | :--- |
| `request_submitted` | Request Submitted | Customer | Both | `driver_assigned`, `cancelled` |
| `driver_assigned` | Driver Assigned | Admin | Both | `driver_accepted`, `request_submitted` (on reject), `driver_assigned` (reassign), `cancelled` |
| `driver_accepted` | Driver Accepted | Driver | Both | `driver_on_the_way`, `cancelled` |
| `driver_on_the_way` | Driver on the Way | Driver | Both | `driver_arrived`, `cancelled` |
| `driver_arrived` | Driver Arrived | Driver | Both | `vehicle_collected` (Showroom), `trip_started` (My Car), `cancelled` |
| `vehicle_collected` | Vehicle Collected | Driver | Showroom Only | `trip_started` |
| `trip_started` | Trip Started | Driver | Both | `trip_completed` |
| `trip_completed` | Trip Completed / Delivered | Driver | Both | *(Terminal)* |
| `cancelled` | Cancelled | Customer / Admin | Both | *(Terminal)* |

---

## 5. Non-Functional Requirements

- **Cross-Platform Parity**: Every customer and driver flow must work cleanly on both **iOS (15+)** and **Android (10+ / API 29+)**.
- **Security**: Row-Level Security (RLS) enabled on every Supabase table; driver KYC documents stored in a private bucket accessible only to the owning driver and admins; SMS OTP keys and Cloudinary upload signatures never exposed in client bundles.
- **Cost Discipline**:
  - OTP resend cooldown (60 seconds) + rate limiting.
  - Client-side photo compression (max 1600px width, ~0.75 JPEG quality) before Cloudinary upload.
  - Google Maps Autocomplete session tokens and cached route distance per booking draft.
- **Reliability**: Graceful offline/poor-network states, idempotent status transitions, and full booking status audit history.
