# Agent Engineering Rules — DrivePro

Follow these rules whenever modifying code, database schemas, or docs in this repository:

1. **Single Source of Truth (`@drivepro/shared`)**:
   - All enums (`BookingStatus`, `ServiceType`, `UserRole`, `DriverApprovalStatus`, `PaymentStatus`), state transitions (`ALLOWED_TRANSITIONS`), Zod schemas, brand config, and fare calculation formulas live in `packages/shared`.
   - Do not redeclare status strings or fare math inside `app-client`, `app-driver`, `website`, or `supabase/functions`.

2. **iOS & Android Parity**:
   - Every UI screen and native capability (Maps, Camera, Photo Picker, Push Notifications, `tel:` dialer, Safe Areas, KeyboardAvoidingView) must work on **both iOS and Android**.
   - Any new Expo plugin or native permission must be added to both `app.json`/`app.config.ts` (`ios.infoPlist` and `android.permissions`) in the respective app.

3. **Two Distinct Services — Never Merge Forms**:
   - `driver_for_my_car` and `showroom_delivery` have distinct booking forms, validation rules, and driver checklists. Keep them cleanly separated in UI components and schemas.

4. **Backend & RLS Safety**:
   - Never use `SUPABASE_SERVICE_ROLE_KEY`, Cloudinary secret, or SMS OTP keys inside `app-client/`, `app-driver/`, or `website/`.
   - All booking status changes must go through the validated transition function (`booking-transition` Edge Function / RPC) and record an entry in `booking_status_history`.
   - Driver KYC documents go to private Supabase Storage (`driver-documents`), never Cloudinary. Vehicle collection/delivery photos go to Cloudinary via signed upload (`cloudinary-sign`).

5. **Reference Workspace Boundary (`reference/`)**:
   - Use files in `reference/` strictly as UX/feature requirements inspiration.
   - Write 100% original code, UI components, copy, and visual assets for DrivePro. Never copy proprietary source code, API endpoints, private keys, or copyrighted brand assets.

6. **Verification Before Done**:
   - Run `npm run typecheck` after any TypeScript or shared-package edit.
   - Run `npm test` when changing `@drivepro/shared` business logic.
