# 04 — API Endpoints, Feature Flags & Integrations

> **Note:** Only endpoint paths, public base URLs, and integration architectures are documented here. No credentials or tokens are stored.

## 1. Backend Base URLs & Endpoints

**Primary API Base:** `https://api.driveu.in/` (with legacy/web references `http://web0.driveu.in/`, `https://www.driveu.in/`, `https://driveu.in/drivertnc.html`, `https://driveu.in/driver/vacation/`).

### Discovered REST Endpoints (from `hermes-strings.txt`)

| Domain | Endpoint Paths |
| :--- | :--- |
| **Auth & Config** | `driver/login/`, `driver/logout/`, `driver/driver-registration/`, `driver/config/v3/`, `/config` |
| **Home & State** | `driver/app-home/`, `driver/app/dashboard/`, `driver/check-in/`, `driver/check-out/`, `driver/force-free/`, `driver/query-state/`, `driver/update-state/`, `driver/update-vehicle-status/` |
| **Bookings** | `driver/upcoming-bookings/`, `driver/future-bookings/v2/`, `driver/future-bookings/logs/`, `driver/opt-booking/v2/`, `driver/reserve-booking/`, `driver/reject-booking/`, `driver/driver-cancellation/`, `driver/driver-checkout-booking/` |
| **Navigation & B2B** | `driver/driver_eta/`, `driver/trip-planner/`, `driver/rapido-fare/`, `driver/b2b-action/`, `driver/b2b-checklist-poll/` |
| **Vehicles & History** | `driver/add-user-car/`, `driver/get-user-cars/`, `driver/history/forday/`, `driver/history/v2/` |
| **Wallet & Subscriptions** | `wallet/balance/driver/`, `wallet/txn-log/driver/`, `driver/deduct-subscription/` |
| **Profile & Misc** | `driver/id-card/`, `driver/notifications/`, `/api/surveys/?token=` |

## 2. Feature Flags & Remote Config Keys

Observed configuration keys controlling onboarding gates, UI visibility, and device health checks:

- **URL Overrides:** `DRIVER_CONFIG_URL`, `DRIVER_LOGIN_URL`, `DRIVER_LOGOUT_URL`, `DRIVER_CHECKIN_URL`, `DRIVER_CHECKOUT_URL`, `DRIVER_ETA_URL`, `DRIVER_RAISE_CONCERN_URL`, `VACATION_PLANNER_URL`
- **Onboarding & Verification Gates:** `SHOW_JOIN_AS_A_DRIVER`, `SHOW_MOBILE_VERIFICATION`, `SHOW_UPLOAD_DOCS`, `SHOW_PAYMENT_PENDING`, `SHOW_STOPPED_ONBOARDING`, `SHOW_IMEI_OR_MOBILE_CHANGED`, `SHOW_TRAINING_VIDEOS`, `SHOW_OFFICE_LOCATIONS`, `SHOW_ADD_ADDRESS`, `SHOW_WELCOME_SCREEN`
- **Operational UI Toggles:** `SHOW_DASHBOARD`, `SHOW_EARNING_DETAILS`, `SHOW_CHAT_OPTION`, `SHOW_BOOKINGS_CLICKED`, `SHOW_DRIVER_PHOTO`, `show_booking_types`, `show_car_types`, `show_time_slots`, `show_plan_subscription`, `show_wallet_recharge`, `show_scanner`, `show_trip_extra`, `show_helmet`
- **Health & Compliance Thresholds:** `ENABLE_HEALTH_CHECK`, `min_battery_life`, `min_battery_percent`, `min_internet_speed`, `USE_SIP`
- **Driver State Flags:** `is_active`, `is_b2b`, `is_eligible`, `is_immediate`, `is_insured`, `is_low_balance`, `is_maxedout`, `is_mgb` (Minimum Guarantee Bonus), `is_opted`, `is_payment_pending`, `is_preferred_driver`, `is_quality_ticket`, `is_suspended`

## 3. Third-Party SDKs & Payment Integrations

| Category | Provider / SDK | Details from APK |
| :--- | :--- | :--- |
| **Payments (Primary)** | **Juspay HyperSDK** (`in.juspay.hypersdk`, `assets/juspay/payments/in.juspay.hyperpay/driveu.json`) | Gateways: **Cashfree** (`GOCASHFREE`, id `70`) & **YesBiz** (`YES_BIZ`, id `514`). Supports UPI Collect, UPI Intent/Pay, UPI QR, UPI In-App, Cards (Visa/Master/RuPay/Amex/Maestro), Netbanking (30+ banks), and Wallets (Amazon Pay, Mobikwik, PhonePe). |
| **Payments (Secondary)** | **Razorpay** (`com.driveu.partner.razorpay.AddMoneyActivity`) | Wallet top-up flow |
| **OTA Updates** | **Juspay Airborne** (`in.juspay.airborne`) | Over-the-air React Native bundle updates |
| **Analytics & Surveys** | **PostHog** (`com.posthog.*`, `PostHogProvider`, `PostHogSurveyProvider`, `PostHogMaskView`) | Product analytics, session/view masking, OTLP traces/metrics, and in-app branching surveys (`/api/surveys/?token=`) |
| **Push & Crash Reporting** | **Firebase** (`com.google.firebase`, 1,227 classes) | FCM (`MyFirebaseMessagingService`), Crashlytics, Remote Config, Performance Monitoring |
| **Maps** | **Google Maps SDK** + `react-native-maps` | Custom map & heatmap styling (`google_map_style.json`, `heat_map_style.json`) |
