# Delivery Roadmap & Store Release Checklist — DrivePro

**Baseline Estimate:** 10–12 Weeks (iOS commercial adjustment subject to client review per updated v1.1 proposal)

---

## Phase 1 (Weeks 1–2): Requirements, Brand & Design Sign-off
- [ ] Confirm final brand name, logo, and color palette in `packages/shared/src/config/brand.ts`
- [ ] Confirm Pune fare rules (base fare, per-km, round-trip multiplier, showroom fee, cancellation policy)
- [ ] Confirm SMS OTP provider (MSG91 / 2Factor) and DLT template registration (start early — DLT takes 3–7 days)
- [ ] Confirm client-owned **Google Play Console** ($25) & **Apple Developer Program** ($99/yr) accounts
- [ ] Populate `reference/` with extracted UX/feature notes for final screen review

## Phase 2 (Weeks 3–5): Backend, Shared Package & Customer App (iOS + Android)
- [ ] Provision Supabase project, run SQL migrations + RLS + private `driver-documents` bucket
- [ ] Deploy Edge Functions: `auth-send-otp`, `auth-verify-otp`, `booking-transition`
- [ ] Build Customer App auth, profile, service selector, both booking forms, fare estimator, and live status screen
- [ ] Configure Google Maps Places/Distance + FCM/APNs push token registration

## Phase 3 (Weeks 6–8): Driver App (iOS + Android) & Showroom Workflow
- [ ] Build Driver onboarding, document upload (Supabase Storage), and approval-gate screen
- [ ] Build Online/Offline toggle, incoming booking cards, Accept/Reject flow
- [ ] Build Driver for My Car & Showroom Delivery step-by-step workflows
- [ ] Integrate `expo-image-picker` / `expo-camera` + client compression + `cloudinary-sign` upload for Collection & Delivery photos

## Phase 4 (Weeks 9–10): Admin Website & End-to-End Integration
- [ ] Build Admin login + KPI dashboard
- [ ] Build Driver verification queue (signed document viewer + approve/reject/deactivate)
- [ ] Build Live Booking Dispatch board (manual assign/reassign + status log + Cloudinary photo comparison)
- [ ] Build Fare Rules editor & Cash/UPI Payment Collection ledger

## Phase 5 (Weeks 11–12): QA, Store Builds & Handover
- [ ] End-to-end QA on physical Android & iOS devices (TestFlight + Play Internal Testing)
- [ ] Set Google Maps API key restrictions (Android SHA-1, iOS Bundle ID, Web HTTP referrer) & billing alerts
- [ ] Deploy Admin Website to Vercel + custom domain
- [ ] Submit Android `.aab` to Play Store & iOS `.ipa` to App Store Connect via EAS Build
- [ ] 30-day post-handover bug-fix support window begins

---

## App Store & Play Store Readiness Checklist (iOS + Android)
- **iOS (`app-client` & `app-driver`)**:
  - Unique Bundle IDs (e.g., `in.drivepro.client`, `in.drivepro.driver`)
  - `NSLocationWhenInUseUsageDescription`, `NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription`
  - APNs `.p8` key uploaded to Firebase Cloud Messaging
  - Privacy Policy URL & Account Deletion option inside app (mandatory for App Store Review)
- **Android (`app-client` & `app-driver`)**:
  - Matching Application IDs, Google Services JSON (`google-services.json`), Play App Signing key
  - Data Safety form completed in Play Console
