# 05 — Design System, Media Assets & UX Takeaways for DrivePro

## 1. Typography (`assets/fonts/`)

DriveU Partner bundles **Roboto** (with a custom-named bold variant) plus **TradeGothicLT**, **digital7** (7-segment numeric display for timers/meters), and **17 icon font families** (MaterialCommunityIcons, MaterialIcons, FontAwesome 5, Ionicons, Feather, AntDesign, etc.):

- `DriveuRobotoBold.ttf` (127,744 B)
- `Roboto-Regular.ttf` (171,676 B), `Roboto-Medium.ttf` (129,768 B), `Roboto-SemiBold.ttf` (168,656 B), `Roboto-Bold.ttf` (127,744 B)
- `TradeGothicLT.ttf` (77,384 B)
- `digital7.ttf` (34,360 B) — likely used for countdown timers / trip meter displays

## 2. Audio Cues & Sound Design (`res/raw/`)

A standout UX pattern in DriveU Partner is **voice/sound-cue feedback** for critical driver states when the driver is on the road and cannot look at the screen:

| Asset | Purpose |
| :--- | :--- |
| `start_trip.mp3` | Audio confirmation when trip starts |
| `booking_modified.mp3` | Alert when customer/ops modifies an active booking |
| `notification1.mp3`, `notification2.mp3`, `s1.mp3`, `ipl_sound.wav` | Tiered notification & incoming job chimes |
| `gps.mp3` | Spoken/audio alert when GPS is turned off |
| `internet.mp3` | Spoken/audio alert when internet connectivity drops |
| `battery.mp3` | Spoken/audio alert when battery falls below `min_battery_percent` |
| `coffee_break.mp3`, `water_drip.mp3` | Break / hydration or idle reminder cues |
| `record_start.wav`, `record_finished.wav`, `record_error.wav` | Voice message / audio recording feedback |

## 3. Lottie Animations & Map Styles (`res/raw/`)

- `launch_anim.json` — Branded splash/launch animation
- `heat_map_lottie.json` — Demand heatmap pulse/loader
- `mock_location_anim.json` — Visual warning when mock location / GPS spoofing is detected
- `no_internet_connection.json` — Offline state illustration
- `wallet_loader_anim.json` — Wallet & payout loading state
- `empty_home_location_lottie.json` — Empty preferred home-zone state
- `google_map_style.json`, `heat_map_style.json` — Custom Google Maps JSON themes
- `swipe_arrow_blue_left.gif` — Swipe-to-accept/start-trip affordance

## 4. Key UX & Product Takeaways for DrivePro

1. **Audio-First Road Safety Alerts:** Playing distinct audio cues (`gps.mp3`, `internet.mp3`, `battery.mp3`, `booking_modified.mp3`) prevents missed jobs and compliance drops while driving.
2. **Floating Bubble + Full-Screen Incoming Alert:** Drivers spend most of their trip inside Google Maps; a lightweight overlay bubble + full-screen lock-screen intent ensures high acceptance rates.
3. **Interactive "Dummy Booking" Simulator (`DummyBookingFlow`):** Letting newly onboarded drivers practice accepting, starting, and completing a fake trip reduces support tickets and early cancellations.
4. **Structured Device Health Guardrails:** Checking GPS, internet speed, battery percentage, and mock-location status before/during duty prevents mid-trip tracking failures.
5. **Dual-Track Booking Model:** Separating **Immediate** bookings from **Future / Reserved** bookings (`FutureBookings`, `FututreBookingCheckIn`, `AdvancedBookings`) with exact-alarm check-in reminders improves driver utilization.
6. **Instant Payouts & Transparent Earnings Breakup:** Dedicated `WithdrawMoneyActivity` + `EarningsBreakupComponent` + `DriverIncentiveCard` (including MGB — Minimum Guarantee Bonus) keeps driver trust high.
