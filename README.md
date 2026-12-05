# DrivePro — Driver-on-Demand & Showroom Delivery Platform

> **Working Brand Name:** `DrivePro` (centralized in `packages/shared/src/config/brand.ts` — change in one place before store submission).
> **Initial Market:** Pune, Maharashtra, India
> **Platforms:** Customer Mobile App (iOS & Android), Driver Mobile App (iOS & Android), Admin Website (Web)

---

## What This Platform Does

DrivePro is **not** a cab-hailing service (no vehicles are owned or supplied). It connects vehicle owners with verified professional drivers across two distinct services:

1. **Driver for My Car** — Hire a professional driver to drive the customer's personal vehicle (one-way or round trip, immediate or scheduled).
2. **New Vehicle Showroom Delivery** — Hire a verified driver to collect a newly purchased vehicle from a dealership/showroom, capture mandatory collection and delivery photos, and deliver it to the customer's address.

---

## Repository Structure

```text
d:\Drive U\
├── app-client/               # Customer Mobile App (React Native + Expo, iOS & Android)
├── app-driver/               # Driver Mobile App (React Native + Expo, iOS & Android)
├── website/                  # Admin Dashboard (React + Vite + TypeScript + Tailwind CSS)
├── packages/
│   └── shared/               # Shared TS types, Zod schemas, booking state machine, fare estimator
├── supabase/                 # PostgreSQL migrations, RLS policies, storage & Edge Functions
├── docs/                     # PRD, Architecture, DB/API Spec, Design System, Guidelines, Roadmap
├── .agents/                  # AI coding agent rules, architecture map, and task workflows
├── reference/                # Staging area for extracted competitive/UX reference findings
├── Driver_Platform_MVP_Proposal_v1.1.docx
├── Driver_Platform_Quotation_Summary.docx
├── package.json
├── pnpm-workspace.yaml
└── .env.example
```

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Customer App** | React Native + Expo (TS) | Cross-platform iOS & Android customer booking app |
| **Driver App** | React Native + Expo (TS) | Cross-platform iOS & Android driver workflow & camera capture |
| **Admin Website** | React + Vite + Tailwind (TS) | Web dashboard for approvals, dispatch, fares & collections |
| **Shared Logic** | `@drivepro/shared` | Single source of truth for types, statuses, validation & fares |
| **Backend & DB** | Supabase (PostgreSQL + RLS) | Database, Auth, Private Document Storage, Realtime, Edge Functions |
| **Vehicle Photos** | Cloudinary | Showroom collection & delivery photo storage |
| **Push Alerts** | Firebase Cloud Messaging + APNs | Android & iOS booking/status push notifications |
| **Maps & Distance** | Google Maps Platform | Location search, map picker, route distance & ETA |
| **SMS OTP** | MSG91 / 2Factor (DLT) | Indian mobile OTP login verification via Edge Function |

---

## Quick Start

### Prerequisites
- **Node.js** `>= 20` (tested on `v24.19.0`)
- **npm** `>= 10` (tested on `11.17.0`)
- **Expo CLI / EAS CLI** (for mobile builds; Xcode on macOS required for local iOS simulator/builds, or use EAS Build from Windows)
- **Supabase CLI** (optional, for local DB/Edge Functions)

### Install & Verify

```bash
npm install
npm run typecheck
```

### Run Individual Apps

```bash
# Admin Website (http://localhost:5173)
npm run dev:web

# Customer App (Expo Dev Server)
npm run dev:client

# Driver App (Expo Dev Server)
npm run dev:driver
```

---

## Documentation Index

* [Product Requirements Document (PRD)](./docs/PRD.md)
* [System Architecture](./docs/ARCHITECTURE.md)
* [Database Schema & API Spec](./docs/DATABASE_AND_API.md)
* [Design System & UI Guidelines](./docs/DESIGN_SYSTEM.md)
* [Engineering & Security Guidelines](./docs/GUIDELINES.md)
* [Delivery Roadmap & App Store Checklist](./docs/ROADMAP.md)
* [Agent Rules & Workflows](./.agents/RULES.md)
* [Reference Workspace Guide](./reference/README.md)
