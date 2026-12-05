# 02 — Manifest, Permissions, Services & Receivers

Decoded from `AndroidManifest.xml` (1,535 lines, `package="com.driveu.partner"`).

## 1. Permissions (39 Total)

### Location & Activity Tracking
- `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, `ACCESS_BACKGROUND_LOCATION` — Continuous driver GPS tracking during active duty and trips.
- `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_LOCATION` — Keeps location services alive when the app is backgrounded.
- `ACTIVITY_RECOGNITION` — Detects driving/walking/idle motion states.
- `com.driverapp.permission.MAPS_RECEIVE` — Legacy custom signature permission (retained from earlier `com.driverapp` package naming).

### Incoming Job Alerts, Overlay & Alarms
- `SYSTEM_ALERT_WINDOW`, `ACTION_MANAGE_OVERLAY_PERMISSION` — Powers `FloatingBubbleService` and pop-over job alerts above other apps (e.g., Google Maps).
- `USE_FULL_SCREEN_INTENT` — Wakes the lock screen with an incoming booking ring/alert.
- `SCHEDULE_EXACT_ALARM`, `USE_EXACT_ALARMS` — Triggers scheduled future-booking check-in reminders and auto-checkout countdowns.
- `WAKE_LOCK`, `VIBRATE`, `RECEIVE_BOOT_COMPLETED`, `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS` — Ensures the driver app stays reachable after reboot or Doze mode.

### Camera, Audio & Storage
- `CAMERA` (`android.hardware.camera` required) — Selfie check-in, KYC docs, parking QR/code scanner, accident/checklist photos.
- `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS`, `READ_MEDIA_AUDIO` — In-app voice recording / chat (`record_start.wav`, `record_finished.wav`) and call/alert audio routing.
- `READ_EXTERNAL_STORAGE` (maxSdk 32), `WRITE_EXTERNAL_STORAGE` (maxSdk 28) — Legacy media attachment uploads.

### Device, Phone, Contacts & System State
- `READ_PHONE_STATE`, `READ_BASIC_PHONE_STATE` — SIM/IMEI change detection (`SHOW_IMEI_OR_MOBILE_CHANGED`) and phone call state (`PhoneCallReceiver`).
- `READ_CONTACTS`, `WRITE_CONTACTS` — Driver referral / emergency contact selection.
- `GET_ACCOUNTS` — Google account lookup.
- `PACKAGE_USAGE_STATS` — Detects foreground app usage / essential service compliance.
- `REQUEST_DELETE_PACKAGES` — Legacy APK self-update cleanup.
- `NFC` — Juspay HyperSDK NFC card reading (`juspay_hyper_nfc_res.xml`).
- `POST_NOTIFICATIONS` — Android 13+ notification runtime permission.
- `INTERNET`, `ACCESS_NETWORK_STATE`, `com.google.android.c2dm.permission.RECEIVE`, `AD_ID`, `ACCESS_ADSERVICES_*`, `BIND_GET_INSTALL_REFERRER_SERVICE` — Networking, FCM push, and attribution.

## 2. Background Services (13 DriveU Services)

| Service Class | Foreground Type | Purpose |
| :--- | :--- | :--- |
| `LocationPollerService` | `0x8` (`location`) | Periodic GPS polling while on duty |
| `LocationPollerJobIntentService` | `0x8` (`location`) | Job-scheduled location polling |
| `LocationUpdateService` | `0x8` (`location`) | Active trip / online location streaming |
| `PersistLocationUpdateService` | `0x8` (`location`) | Persistent background location updates |
| `CheckInForegroundService` | `0xa` (`location` \| `dataSync`) | Keeps driver checked-in state active |
| `BookingPoller` | — | Polls backend for new/updated bookings as FCM fallback |
| `EssentialServicesMonitor` | — | Monitors GPS, internet, battery, and mock-location status |
| `BubbleService` / `FloatingBubbleService` / `FloatingBubbleServiceConfig` | — | Floating overlay widget when driver switches to Maps/other apps |
| `UploadChecklistService` | — | Background upload of B2B/trip vehicle inspection checklists |
| `FileUploadService` | — | Background upload of accident photos and ticket attachments |
| `MyFirebaseMessagingService` | — | Handles FCM push notifications & incoming booking wakeups |
| `OnClearFromRecentService` | — | Detects app swipe-away from Recents to clean up or alert |

## 3. Broadcast Receivers (13 DriveU Receivers)

- **Booking & Alerts:** `IncomingReceiver` (incoming booking trigger), `BookingReceiver`, `BookingAlertDismissReceiver`, `NotificationDismissReceiver`, `AlarmReceiver`
- **Location & Motion:** `LocationPoller`, `LocationReceiver`, `ActivityUpdateReceiver`, `GPSChangeReceiver`
- **Connectivity & Device State:** `ConnectivityChangeReceiver`, `PhoneCallReceiver`, `BootCompletedIntentReceiver`, `MessageBroadcastReceiver`

## 4. App Queries (`<queries>`)

The manifest declares `<queries>` for:
- Launcher apps, YouTube API service (`com.google.android.youtube.api.service.START` for training videos), Camera capture, `image/jpeg` share, Phone contact picker (`vnd.android.cursor.dir/phone_v2`), and **UPI intent handling** (`upi://pay`).
