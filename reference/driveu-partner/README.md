# DriveU Partner APK — Reverse Engineering Dossier

> **Research Purpose:** Static reverse-engineering analysis of `DriveU Partner.apk` for UX pattern study and feature planning for **DrivePro** (see [reference/README.md](../README.md)). All code, UI, and assets built for DrivePro remain 100% original.

## Target Metadata

| Property | Value |
| :--- | :--- |
| **Package Name** | `com.driveu.partner` |
| **Version Name / Code** | `11.24.28` (`versionCode: 237`) |
| **SDK Targets** | `minSdkVersion: 24` (Android 7.0) · `targetSdkVersion: 36` · `compileSdkVersion: 36` |
| **APK Type** | Base APK (`android:requiredSplitTypes="base__abi"`, 3,477 ZIP entries, ~58.4 MB) |
| **Build Toolchain** | Android Gradle Plugin `8.13.0` · Kotlin `1.9.24` · Java 17 bytecode |
| **JS Runtime** | React Native **Hermes Bytecode v96** (`assets/index.android.bundle`, 3,376,972 bytes) |
| **DEX Footprint** | 4 DEX files (`classes.dex`–`classes4.dex`), 24,319 unique classes (814 `com.driveu.*` classes) |
| **JS Footprint** | 19,382 Hermes functions · 20,512 strings |

## Executive Summary

**DriveU Partner** is a **hybrid Native Android (Kotlin + Jetpack Compose) and React Native (Hermes)** driver partner application:

1. **Native Kotlin / Jetpack Compose Core (`com.driveu.partner.*`)** owns high-reliability, OS-integrated, and newer modular features:
   - **Background Location & Watchdogs:** Foreground location services, boot receivers, GPS/connectivity monitors, mock-location detection, and app usage/battery checks.
   - **Incoming Booking Alerts & Floating Bubble:** `SYSTEM_ALERT_WINDOW` overlay bubble (`FloatingBubbleService`) and full-screen incoming job alerts (`IncomingReceiver`).
   - **Jetpack Compose + Hilt Modules:** Preferred onboarding zones, instant wallet withdrawal, booking details/modification/summary, heatmap zones, driver plans, add-on services, and in-app chat.
   - **Onboarding, KYC, BGV & LMS:** Aadhaar, PAN, Driving License, Police Verification, e-Shram, Vaccination, training videos, quizzes, and a simulated "Dummy Booking" flow.
2. **React Native + Hermes Bundle (`assets/index.android.bundle`)** powers the main operational shell (`MainActivity`):
   - **Home / Dashboard & Booking Lists:** Immediate bookings, Future/Advanced bookings, booking tiles, earnings breakup, incentive cards, and interactive modals (cash collection, cancellation, checkout, directions, vehicle registration selection).
   - **OTA Bundle Delivery:** Integrates **Juspay Airborne** (`in.juspay.airborne`) for over-the-air JS bundle updates.
   - **Payments & Telemetry:** **Juspay HyperSDK** (Cashfree + YesBiz UPI, Cards, Netbanking, Wallets), **Razorpay** (`AddMoneyActivity`), **PostHog** (analytics, surveys, session masking), and **Firebase** (FCM, Crashlytics, Remote Config, Performance).

## Folder Structure

| File / Directory | Description | Git Status |
| :--- | :--- | :--- |
| [01-architecture-and-tech-stack.md](file:///d:/Drive%20U/reference/driveu-partner/01-architecture-and-tech-stack.md) | Hybrid Native + RN architecture, DI, storage, networking, OTA, and SDKs | Tracked |
| [02-manifest-permissions-and-services.md](file:///d:/Drive%20U/reference/driveu-partner/02-manifest-permissions-and-services.md) | Decoded `AndroidManifest.xml` breakdown: 39 permissions, 102 activities, 13 services, 13 receivers | Tracked |
| [03-screens-and-user-flows.md](file:///d:/Drive%20U/reference/driveu-partner/03-screens-and-user-flows.md) | End-to-end screen & modal inventory mapped across the driver lifecycle | Tracked |
| [04-api-and-integrations.md](file:///d:/Drive%20U/reference/driveu-partner/04-api-and-integrations.md) | REST endpoints (`api.driveu.in`), feature flags, payment gateways, and analytics | Tracked |
| [05-design-system-and-media-assets.md](file:///d:/Drive%20U/reference/driveu-partner/05-design-system-and-media-assets.md) | Fonts, 30 raw audio/Lottie assets, map styles, and UX takeaways for DrivePro | Tracked |
| `decompiled/` | Decoded `AndroidManifest.xml`, `hermes-header.json`, `hermes-strings.txt`, `hermes-functions.txt`, `dex-classes.txt` | Gitignored |
| `raw-dump/` | Unpacked raw APK contents (`assets/`, `res/`, `classes*.dex`, `META-INF/`) | Gitignored |
