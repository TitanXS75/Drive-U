# 01 — Architecture & Tech Stack

## 1. Hybrid Native + React Native Architecture

DriveU Partner uses a **brownfield / hybrid architecture** where a Native Android Kotlin application hosts React Native (`MainActivity`) alongside dedicated Native XML and Jetpack Compose (`ComposeNavigationActivity`) screens.

```
┌──────────────────────────────────────────────────────────────────────┐
│                     com.driveu.partner.App (Hilt)                    │
├──────────────────────────────────┬───────────────────────────────────┤
│   React Native Shell (Hermes)    │   Native Kotlin / Compose Layer   │
│   MainActivity + index.android   │   ComposeNavigationActivity +     │
│   .bundle (HBC v96, 19,382 fns)  │   Feature Activities (463 core    │
│                                  │   com.driveu.partner.* classes)   │
├──────────────────────────────────┴───────────────────────────────────┤
│  Native Bridge: com.driveu.partner.NativeMethods                     │
│  + RN Modules (Reanimated, Maps, SVG, Screens, WebView, AsyncStorage)│
├──────────────────────────────────────────────────────────────────────┤
│  Background & OS Layer: Foreground Location Services, BookingPoller, │
│  FloatingBubbleService, EssentialServicesMonitor, FCM, BroadcastRx   │
├──────────────────────────────────────────────────────────────────────┤
│  Data & Infra: Room DB · DataStore · Retrofit2/OkHttp3 · Hilt DI ·   │
│  Juspay Airborne (OTA) · Juspay HyperSDK · Razorpay · PostHog        │
└──────────────────────────────────────────────────────────────────────┘
```

### Evidence from DEX & Hermes Inspection
- **Build System:** AGP `8.13.0`, Kotlin `1.9.24`, Java `17` target (`kotlin-tooling-metadata.json`, `app-metadata.properties`).
- **React Native & Hermes:**
  - `assets/index.android.bundle` is **Hermes Bytecode v96** (`magic: 0x1f1903c103bc1fc6`, `fileLength: 3,376,972` bytes, `functionCount: 19,382`, `stringCount: 20,512`).
  - `com.facebook.react` (1,333 DEX classes), `com.facebook.soloader` (88 classes), `com.facebook.imagepipeline` (Fresco, 74 classes).
- **Jetpack Compose + Material 3:**
  - `androidx.compose.material3` (1,606 classes), `coil.compose` (63 classes), `ComposeNavigationActivity` (`Hilt_ComposeNavigationActivity`).
- **Dependency Injection:** `dagger.hilt.android` (113 classes) with `_com_driveu_partner_App` root.

## 2. React Native Libraries & Native Modules

Observed from `hermes-strings.txt` and `dex-classes.txt`:

| Library / Module | Purpose |
| :--- | :--- |
| `react-native-screens` (`RNSScreen`, `RNSScreenStack`, `RNSTabsHost`) | Native stack & tab navigation |
| `react-native-reanimated` (`NativeReanimatedModule`, `NativeWorklets`) | High-FPS UI animations |
| `react-native-gesture-handler` (`RNGestureHandlerModule`) | Touch & swipe gestures |
| `react-native-maps` (`com.rnmaps.maps`, `MapView`, `MapHeatmap`, `MapPolyline`) | Google Maps rendering & heatmaps |
| `react-native-svg` (`com.horcrux.svg`, `RNSVGSvgView`) | Vector icons & custom graphics |
| `react-native-webview` (`RNCWebView`) | Embedded web flows (vacation planner, T&C, etc.) |
| `react-native-pager-view` (`RNCViewPager`) | Swipeable tabs / onboarding carousels |
| `@react-native-async-storage/async-storage` (`RNCAsyncStorage`) | Key-value persistence in JS |
| `@react-native-masked-view/masked-view` (`RNCMaskedView`) | Masked UI effects |
| `react-native-safe-area-context` (`RNCSafeAreaProvider`) | Edge-to-edge safe area insets |
| `react-native-edge-to-edge` (`RNEdgeToEdge`) | Android edge-to-edge display |
| `com.driveu.partner.NativeMethods` | Custom JS ↔ Native bridge for driver state, check-in/out, location, and native screens |

## 3. Native Android Stack

| Layer | Technology | Observed Usage |
| :--- | :--- | :--- |
| **DI** | Dagger Hilt | ViewModels, Repositories, App-level singletons |
| **Local DB** | AndroidX Room (`androidx.room`, 202 classes) + DataStore (`androidx.datastore.preferences`, 85 classes) | `com.driveu.partner.data.dao` (9 DAO classes) for caching bookings, locations, and state |
| **Networking** | Retrofit2 (`retrofit2`, 88 classes) + OkHttp3 (`okhttp3`, 107 classes) + Gson (`com.google.gson`, 217 classes) | REST API communication with `api.driveu.in` |
| **Background Jobs** | WorkManager (`EssentialServicesWorker`), `JobIntentService`, `ForegroundService` | Persistent location tracking, booking polling, file/checklist uploads |
| **Camera** | CameraX (`CameraXActivity`, `frontCamera`, `CameraCaptureActivity`) | Selfie verification, KYC document capture, car inspection/thermometer photos |
| **OTA Updates** | Juspay Airborne (`in.juspay.airborne`, 89 classes) | Over-the-air React Native bundle updates |
| **Utilities** | `com.blankj.utilcode` (289 classes), `com.birbit.android` (Priority Job Queue, 113 classes) | Device info, permissions, resilient offline job queues |

## 4. Subpackage Inventory (`com.driveu.partner.*`)

The native codebase is organized into **39 feature & infrastructure subpackages**:
- **Core App & Navigation:** `App`, `Splash`, `DriverSplashScreen`, `MainActivity`, `ComposeNavigationActivity`, `NativeMethods`
- **Bookings & Trips:** `incomingbooking`, `futureBooking`, `bookingDetails`, `bookingModification`, `bookingSummary`, `driverRapidoBooking`, `driverAddOnServices`, `autoCheckout`
- **Driver Operations:** `location`, `heatMapZone`, `driverHomeLocation`, `driverPlan`, `driverPerformance`, `driverProfile`, `bubble`, `livecard`
- **Onboarding & Training:** `onboarding` (incl. `preferredZones`), `afterTraining`, `driverDocuments`, `driverVaccination`, `driverCovid19Training`, `dummyBooking` (LMS)
- **Payments & Incentives:** `instantWithdrawal`, `razorpay`, `juspay`, `driverReferral`, `offers`
- **Support & Media:** `chat`, `driverRaiseTickets`, `camera`, `frontCamera`, `imageUpload`, `webView`, `pages`, `view`
- **Infrastructure:** `data` (`dao`), `model`, `services`, `receivers`, `provider`
