# Design System & UI Guidelines — DrivePro

## 1. Brand & Aesthetic Direction
* **Personality:** Trustworthy, punctual, calm, and high-contrast — suited for handing over personal or brand-new vehicles.
* **Centralized Brand Tokens:** All brand name strings (`DrivePro`), support phone numbers, and colors are defined once in `@drivepro/shared` (`brand.ts` & `tokens.ts`) so rebranding requires updating a single file.

---

## 2. Color Palette

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `brand.primary` | `#0F172A` | Deep Slate Navy — Headers, primary text, dark surfaces |
| `brand.accent` | `#16A34A` | Emerald Green — Primary CTAs ("Book Driver", "Go Online", "Approve") |
| `brand.accentHover` | `#15803D` | Pressed/hover CTA state |
| `brand.secondary` | `#2563EB` | Cobalt Blue — Showroom Delivery highlights, links, informational badges |
| `surface.bg` | `#F8FAFC` | App & dashboard background canvas |
| `surface.card` | `#FFFFFF` | Elevated cards, booking sheets |
| `surface.border` | `#E2E8F0` | Subtle 1px dividers & input borders |
| `text.primary` | `#0F172A` | Headings & primary values |
| `text.secondary` | `#475569` | Labels, metadata, timestamps |
| `status.warning` | `#D97706` | Pending approval, Driver assigned (awaiting accept) |
| `status.danger` | `#DC2626` | Cancelled, Rejected, Unpaid alert |
| `status.success` | `#16A34A` | Approved, Completed / Delivered, Paid |

---

## 3. Typography & Spacing
* **Mobile (`app-client`, `app-driver`)**: System font stack (`SF Pro` on iOS, `Roboto` on Android) for crisp native rendering and fast startup.
* **Admin Website (`website`)**: `Inter` (UI) + `JetBrains Mono` (booking codes like `DP-2026-000142`, tabular numbers for fares).
* **Spacing Scale**: `4, 8, 12, 16, 20, 24, 32` px. Minimum touch target: **44×44 pt** on iOS / **48×48 dp** on Android.

---

## 4. Mobile Platform Rules (iOS & Android Parity)
1. **Safe Areas**: Wrap all screens with `SafeAreaView` / `useSafeAreaInsets` so content clears iPhone Dynamic Island/home indicator and Android gesture bars.
2. **Keyboard Handling**: All booking forms and OTP inputs use `KeyboardAvoidingView` (`padding` on iOS, `height` on Android) inside scrollable containers.
3. **Pickers & Modals**: Scheduled date/time pickers respect native iOS wheel/inline sheets and Android material dialogs.
4. **Navigation**: Clear bottom tabs (`Home`, `Bookings`, `Profile`) + stack screens for booking creation and live status details.
5. **Two Distinct Booking Flows**:
   * **Driver for My Car** uses clean green accents and car/route badges.
   * **New Vehicle Showroom Delivery** uses blue showroom badges, vehicle make/model header, and mandatory photo-checklist indicators.

---

## 5. Admin Website Layout (`website`)
* **Left Sidebar Navigation**: Dashboard, Bookings (Live Dispatch), Drivers (Approvals & Online Status), Customers, Fare Rules, Collections Ledger.
* **Responsive Breakpoints**: Desktop-first (`>= 1280px` side-by-side dispatch + detail drawer), cleanly usable on tablets (`768px+`).
* **Photo Inspection Drawer**: Side-by-side grid comparing **Collection Photos** vs **Delivery Photos** with timestamps and handover notes.
