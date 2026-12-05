# Engineering, Security & Operations Guidelines — DrivePro

## 1. Repository & Dependency Discipline
* **Package Manager:** `npm` workspaces only (`npm install`, `npm run ... -w ...`). Never mix `pnpm` or `yarn` lockfiles.
* **Shared First:** Any type, enum, booking status transition, Zod schema, or fare calculation belongs in `packages/shared`. Never duplicate business logic across `app-client`, `app-driver`, or `website`.
* **Strict TypeScript:** `"strict": true` across all packages. No `any` without an inline justification comment.

---

## 2. Security & Privacy Rules (Non-Negotiable)
1. **Zero Secrets in Client Bundles:**
   * Only `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and restricted Google Maps client keys may appear in client env vars.
   * `SUPABASE_SERVICE_ROLE_KEY`, SMS OTP API keys (MSG91/2Factor), Cloudinary API Secret, and Firebase Service Account JSON must **only** live in Supabase Edge Function secrets.
2. **Row-Level Security (RLS):**
   * Every table in `public` must have `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`.
   * Never expose `driver-documents` via a public bucket; always generate short-lived signed URLs (`<= 300s`) for admin review.
3. **Role Enforcement:**
   * `profiles.role` cannot be modified by clients.
   * All booking status transitions must pass through `booking-transition` (Edge Function or security-definer RPC) checking both the caller's role and `isValidTransition(current, next, serviceType)`.

---

## 3. Third-Party Cost Controls (Pune Pilot & Scale)
* **SMS OTP:** Enforce 60-second resend cooldown in UI and server-side rate limiting (`max 5 OTPs / hour / phone`).
* **Google Maps:** Always pass Places Autocomplete `sessiontoken` per search session; compute route distance once per confirmed address pair rather than on every keystroke.
* **Cloudinary:** Compress photos on the driver's phone (`width <= 1600px`, `quality = 0.75`) before upload; cap photos per stage (e.g., max 6 at collection, 6 at delivery).
* **Supabase:** Select explicit columns in queries instead of `select('*')` on heavy tables; paginate booking history (`20` per page).

---

## 4. Git & PR Workflow
* **Branch naming:** `feat/<scope>-<short-desc>`, `fix/<scope>-<short-desc>`, `chore/<scope>-<short-desc>`.
* **Before pushing / merging:**
  1. `npm run typecheck` passes across all workspaces.
  2. `npm run lint` passes with zero errors.
  3. Any DB schema change includes an idempotent SQL migration in `supabase/migrations/` and updated types in `packages/shared`.

---

## 5. Testing Strategy
* **Unit Tests (`@drivepro/shared`):** 100% coverage on booking state machine transitions (`ALLOWED_TRANSITIONS`) and fare estimator edge cases (one-way vs round-trip, minimum fare, showroom handling fee, night surcharge).
* **Integration Tests:** Verify Supabase RLS policies (customer cannot read other customers' bookings; driver cannot approve self; non-admin cannot mutate `fare_rules`).
* **Device Smoke Checklist:** Test OTP login, Maps picker, camera upload, push notification wake-up, and `tel:` dialer on both a physical Android device and a physical iOS device (TestFlight) before each milestone demo.
