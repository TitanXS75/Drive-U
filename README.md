<div align="center">

<!-- Animated Typing Header -->
<img src="https://readme-typing-svg.demolab.com?font=Inter&weight=700&size=28&duration=3200&pause=1000&color=2563EB&center=true&vCenter=true&width=780&lines=DrivePro+%E2%80%94+Driver-on-Demand+Platform;Driver+for+My+Car+%26+Showroom+Vehicle+Delivery;iOS+%2B+Android+%2B+Admin+Web+%E2%80%A2+Built+for+Pune" alt="DrivePro Animated Banner" />

# DrivePro — Driver-on-Demand & Showroom Delivery Platform

[![Version](https://img.shields.io/badge/Version-v1.1_MVP-2563EB?style=for-the-badge)](./docs/PRD.md)
[![Market](https://img.shields.io/badge/Market-Pune%2C_Maharashtra-10B981?style=for-the-badge)](./docs/PRD.md)
[![Platforms](https://img.shields.io/badge/Platforms-iOS_%7C_Android_%7C_Web-0F172A?style=for-the-badge)](./docs/ARCHITECTURE.md)
[![Stack](https://img.shields.io/badge/Stack-Expo_%7C_Vite_%7C_Supabase-6366F1?style=for-the-badge)](./package.json)

**Three deliverables. One unified backend. Two specialized driver services.**

[System Architecture](#-system-architecture) · [Workflows & Lifecycles](#-end-to-end-workflows) · [Deliverables](#-three-core-deliverables) · [Timeline & Quotation](#-delivery-timeline--commercial-summary) · [Quick Start](#-quick-start)

</div>

---

## 🧭 What This Platform Is — and Is Not

> **Working Brand Name:** `DrivePro` (centralized in [`packages/shared/src/config/brand.ts`](./packages/shared/src/config/brand.ts) for single-place rebranding before store submission).

**DrivePro is NOT an Uber/Ola-style cab-hailing platform.** No vehicles are owned or supplied by the platform. Instead, customers hire **vetted professional drivers** who travel to the customer (or a dealership) and drive the **customer's own vehicle**.

*Example:* A car owner in **Wakad** wants to reach **Pune Airport** without driving themselves or leaving their car behind. They book a DrivePro driver, who arrives at pickup and drives the customer's personal car to the airport.

### Two Distinct Services (Separate Forms & Workflows)

| Service | What the Customer Needs | What the Driver Executes |
| :--- | :--- | :--- |
| **1. Driver for My Car** | A professional driver to drive the customer's existing personal car (`One-way` or `Round trip`, `Immediate` or `Scheduled`). | Travels to pickup → drives customer's car to destination → marks trip completed. |
| **2. New Vehicle Showroom Delivery** | A verified driver to collect a newly purchased car from a dealership and deliver it to the customer's address. | Reaches showroom → **captures collection photos** → drives to customer → **captures delivery photos + handover notes**. |

---

## 🏗️ System Architecture

All three applications share a single TypeScript domain package (`@drivepro/shared`) and a unified **Supabase** backend with **Cloudinary** for vehicle inspection photos, **Google Maps** for geocoding/estimates, **Firebase** for push alerts, and **DLT-compliant SMS OTP**.

```mermaid
flowchart TB
    subgraph Clients["📱 Client & Operations Surfaces"]
        C["Customer App<br/>app-client (Expo iOS & Android)"]
        D["Driver App<br/>app-driver (Expo iOS & Android)"]
        A["Admin Dispatch Portal<br/>website (React + Vite + Tailwind)"]
    end

    subgraph Shared["📦 Shared Monorepo Core"]
        S["@drivepro/shared<br/>Types · Zod Schemas · 9-State Machine · Pune Fare Calculator"]
    end

    subgraph Backend["⚡ Unified Cloud Backend"]
        SB["Supabase<br/>PostgreSQL + RLS · Auth · Private KYC Storage · Realtime · Edge Functions"]
        CL["Cloudinary<br/>Showroom Collection & Delivery Photos"]
        FCM["Firebase Cloud Messaging + APNs<br/>Assignment & Status Push Alerts"]
        GM["Google Maps Platform<br/>Places Autocomplete · Route Distance · ETA"]
        OTP["Indian SMS OTP Provider<br/>MSG91 / 2Factor (DLT)"]
    end

    C --> S
    D --> S
    A --> S
    C <--> SB
    D <--> SB
    A <--> SB
    D -->|Compressed Vehicle Photos| CL
    SB -->|Signed URLs| A
    SB -->|Trigger Alerts| FCM
    C -->|Maps & Fare Distance| GM
    SB -->|Verify +91 OTP| OTP
```

---

## 🔄 End-to-End Workflows

### Workflow A — Driver for My Car

```mermaid
sequenceDiagram
    autonumber
    actor Customer as 👤 Customer (app-client)
    actor Admin as 🖥️ Admin (website)
    actor Driver as 🚘 Driver (app-driver)

    Customer->>Customer: Mobile +91 OTP Login & Select "Driver for My Car"
    Customer->>Admin: Submit Pickup, Drop, Trip Type, Timing & Est. Fare
    Note over Admin: Status: REQUEST_SUBMITTED
    Admin->>Driver: Manually Assign Approved, Online Driver (Push Alert)
    Note over Admin,Driver: Status: DRIVER_ASSIGNED
    Driver->>Customer: Accept Booking (or Reject -> returns to Admin)
    Note over Customer,Driver: Status: DRIVER_ACCEPTED
    Driver->>Customer: Travel to Pickup -> "On the Way" -> "Arrived"
    Driver->>Customer: Drive Customer's Car -> "Started" -> "Completed"
    Admin->>Admin: Mark Cash / UPI Collection Paid or Unpaid
```

### Workflow B — New Vehicle Showroom Delivery

```mermaid
sequenceDiagram
    autonumber
    actor Customer as 👤 Customer (app-client)
    actor Admin as 🖥️ Admin (website)
    actor Driver as 🚘 Driver (app-driver)
    participant Cloud as ☁️ Cloudinary

    Customer->>Admin: Submit Showroom Name, Vehicle Make/Model, Delivery Address
    Admin->>Driver: Assign Approved Driver (Push Notification)
    Driver->>Driver: Accept -> Travel to Showroom -> "Arrived"
    Driver->>Cloud: Capture & Compress Collection Photos
    Cloud-->>Admin: Store Photo URLs ("Vehicle Collected")
    Driver->>Customer: Drive New Vehicle to Delivery Address ("Trip Started")
    Driver->>Cloud: Capture Delivery Photos + Handover Notes
    Cloud-->>Admin: Mark "Completed / Delivered" + Audit Photos Visible
```

---

## 🚦 Canonical 9-State Booking Lifecycle

Every surface (`app-client`, `app-driver`, `website`) stays synchronized on one canonical state machine enforced in `@drivepro/shared` and PostgreSQL:

```mermaid
stateDiagram-v2
    [*] --> REQUEST_SUBMITTED: Customer submits booking
    REQUEST_SUBMITTED --> DRIVER_ASSIGNED: Admin assigns driver
    DRIVER_ASSIGNED --> DRIVER_ACCEPTED: Driver accepts
    DRIVER_ASSIGNED --> REQUEST_SUBMITTED: Driver rejects (re-queued)
    DRIVER_ACCEPTED --> DRIVER_ON_THE_WAY: Driver en route
    DRIVER_ON_THE_WAY --> DRIVER_ARRIVED: Reached pickup / showroom
    DRIVER_ARRIVED --> VEHICLE_COLLECTED: Showroom collection photos uploaded
    DRIVER_ARRIVED --> TRIP_STARTED: Driver for My Car started
    VEHICLE_COLLECTED --> TRIP_STARTED: Showroom delivery started
    TRIP_STARTED --> TRIP_COMPLETED: Trip finished / Delivery photos uploaded
    TRIP_COMPLETED --> [*]

    REQUEST_SUBMITTED --> CANCELLED: Customer / Admin cancels
    DRIVER_ASSIGNED --> CANCELLED: Customer / Admin cancels
    DRIVER_ACCEPTED --> CANCELLED: Customer / Admin cancels
    CANCELLED --> [*]
```

---

## 📱 Three Core Deliverables

| Deliverable | Directory | Included MVP (v1.0) Capabilities |
| :--- | :--- | :--- |
| **Customer Mobile App** *(iOS & Android)* | [`app-client/`](./app-client/) | `+91` SMS OTP login · Two dedicated booking forms (*Driver for My Car* & *Showroom Delivery*) · Live Pune fare estimate · 9-state status tracker · Assigned driver card + native `tel:` dialer · Cancellation requests · Booking history & showroom photos · FCM push alerts |
| **Driver Mobile App** *(iOS & Android)* | [`app-driver/`](./app-driver/) | Mobile registration · Driving Licence & Aadhaar/ID upload · Admin approval gate · Online/Offline switch · Accept/Reject job queue · Step-by-step status updates · Native `tel:` dialer & Maps navigation · Showroom collection & delivery camera capture (with compression) · Job history |
| **Admin Website** *(Web Dashboard)* | [`website/`](./website/) | Secure admin-only login · Live KPI dashboard · Customer directory · Driver document review (`Approve` / `Reject` / `Deactivate`) · Manual driver assignment & reassignment · Showroom photo viewer · Pune fare rules editor · Cash/UPI payment & collection ledger |

### Explicit MVP Scope Boundaries (v1.0)
To ship reliably within the 10–12 week MVP window, the following are **excluded from v1.0** and planned for **Phase 2–4**:
- Live continuous background GPS map tracking (milestone status updates are used in v1.0)
- Automated driver matching/dispatch (Admin manually assigns/reassigns in v1.0)
- In-app payment gateway (payments are collected via Cash/UPI outside the app and logged in Admin)
- Paid automated KYC APIs, masked VoIP calling, in-app chat, and dealership ERP integrations

---

## 🗓️ Delivery Timeline & Commercial Summary

> Based on [`Driver_Platform_MVP_Proposal_v1.1.docx`](./Driver_Platform_MVP_Proposal_v1.1.docx) & [`Driver_Platform_Quotation_Summary.docx`](./Driver_Platform_Quotation_Summary.docx) (29 November 2026 · Pune Pilot).

```mermaid
flowchart LR
    P1["Weeks 1–2<br/>Requirements & UI/UX<br/>₹9,000"] --> P2["Weeks 3–5<br/>Backend & Customer App<br/>₹57,000 (Backend+Client)"]
    P2 --> P3["Weeks 6–8<br/>Driver App & Showroom Photos<br/>₹31,000"]
    P3 --> P4["Weeks 9–10<br/>Admin Web & Integrations<br/>₹25,000 (Admin+Maps/OTP)"]
    P4 --> P5["Weeks 11–12<br/>QA, Builds & Handover<br/>₹23,000 (QA+Deploy)"]
```

<details>
<summary><strong>💰 Development Cost Breakdown (₹1,45,000 Total) & Payment Milestones</strong></summary>

| # | Component | Estimate |
| :---: | :--- | ---: |
| 1 | Requirement finalisation, user flows & basic UI planning | ₹9,000 |
| 2 | Customer Mobile Application (Android & iOS) | ₹26,000 |
| 3 | Driver Mobile Application (Android & iOS), incl. showroom workflow & photo capture | ₹31,000 |
| 4 | Backend, database, booking logic, Cloudinary & integrations | ₹31,000 |
| 5 | Admin Website, manual driver assignment & photo viewing | ₹17,000 |
| 6 | Maps, OTP & push notification setup | ₹8,000 |
| 7 | Testing, bug fixing & release builds | ₹12,000 |
| 8 | Deployment, documentation & handover (incl. **30 days bug-fix support**) | ₹11,000 |
| | **Total Proposed Development Fee** | **₹1,45,000** |

**Payment Milestones:** `40%` (₹58,000) Project Start → `30%` (₹43,500) Customer & Driver App Demo → `20%` (₹29,000) Admin & End-to-End Demo → `10%` (₹14,500) Final Release & Handover.

</details>

<details>
<summary><strong>☁️ Indicative Third-Party Running Costs & Scaling Budget (Paid Directly by Client)</strong></summary>

| Stage | Monthly Bookings | Indicative Monthly Tech Budget |
| :--- | :---: | :--- |
| **Initial Pilot** | Up to 500 | ₹1,500 – ₹5,000 |
| **Early Growth** | 2,000 – 5,000 | ₹5,000 – ₹15,000 |
| **Growing Pune Operation** | 10,000 – 20,000 | ₹12,000 – ₹35,000+ |
| **Larger Expansion** | 50,000+ | ₹30,000 – ₹1,00,000+ |

*Recommended cost controls:* Restrict Google Maps API keys, set monthly billing alerts, cache route estimates where permitted, enforce OTP resend cooldowns, and compress showroom photos before Cloudinary upload.

</details>

---

## 🔮 Future Enhancements Roadmap (Post-MVP)

| Phase | Planned Capabilities |
| :--- | :--- |
| **Phase 2 — Improved Operations** | Live background GPS tracking · Automated driver matching · Online payment gateway (UPI/Cards) · Driver wallet & instant payouts · Dummy Booking onboarding simulator · Audio road alerts |
| **Phase 3 — Business Expansion** | Multi-city expansion · Multi-language support · Promotions, referrals & driver incentives · Demand heatmaps |
| **Phase 4 — Advanced Vehicle Delivery** | Dealership ERP integrations · Digital vehicle inspection & damage reports · Digital signatures & handover certificates |

---

## 📂 Repository Structure

```text
d:\Drive U\
├── app-client/               # Customer Mobile App (React Native + Expo, iOS & Android)
├── app-driver/               # Driver Mobile App (React Native + Expo, iOS & Android)
├── website/                  # Admin Dispatch Portal (React + Vite + TypeScript + Tailwind CSS)
├── packages/
│   └── shared/               # Shared TS types, Zod schemas, 9-state machine, Pune fare estimator
├── supabase/                 # PostgreSQL migrations, RLS policies, Storage & Edge Functions
├── docs/                     # PRD, Architecture, DB/API Spec, Design System, Guidelines, Roadmap
├── reference/                # Competitive/UX research (DriveU Partner dossier & DrivePro playbook)
├── .agents/                  # AI coding agent rules, architecture map & workflows
├── Driver_Platform_MVP_Proposal_v1.1.docx
├── Driver_Platform_Quotation_Summary.docx
└── .env.example
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** `>= 20` (tested on `v24.19.0`) & **npm** `>= 10`
- **Expo CLI / EAS CLI** (use EAS Build from Windows for iOS/Android binaries)
- **Supabase CLI** (optional, for local Postgres & Edge Functions)

### Install & Verify
```bash
npm install
npm run typecheck
```

### Run Applications Locally
```bash
# Admin Website (http://localhost:5173)
npm run dev:web

# Customer App (Expo Dev Server)
npm run dev:client

# Driver App (Expo Dev Server)
npm run dev:driver
```

---

## 📚 Documentation Index

* [Product Requirements Document (PRD)](./docs/PRD.md)
* [System Architecture](./docs/ARCHITECTURE.md)
* [Database Schema & API Spec](./docs/DATABASE_AND_API.md)
* [Design System & UI Guidelines](./docs/DESIGN_SYSTEM.md)
* [Engineering & Security Guidelines](./docs/GUIDELINES.md)
* [Delivery Roadmap & App Store Checklist](./docs/ROADMAP.md)
* [DrivePro Reference Playbook (`app-driver` Build Plan)](./reference/DRIVEPRO_REFERENCE_PLAYBOOK.md)
* [DriveU Partner Reverse-Engineering Dossier](./reference/driveu-partner/README.md)
