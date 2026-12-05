# 03 — Screens, Components & User Flows

Synthesized from the **102 Manifest Activities**, **463 Core Native Classes**, and **146 PascalCase React Native Components / 607 Handlers**.

## 1. Driver Lifecycle Flow

```mermaid
flowchart LR
    A[Splash & Auth] --> B[Onboarding & KYC]
    B --> C[LMS & Dummy Booking]
    C --> D[Home / Check-In]
    D --> E[Incoming Booking / Bubble]
    E --> F[Active Trip & Checklists]
    F --> G[Summary & Check-Out]
    G --> H[Wallet & Instant Payout]
```

## 2. Screen & Modal Inventory by Domain

### A. Launch, Auth & Onboarding
- **Splash & Entry:** `Splash`, `DriverSplashScreen`, `MainActivity` (RN Shell), `ComposeNavigationActivity` (Compose Shell)
- **Preferred Zones (Compose):** `DriverPreferredLocationActivity` / `DriverPreferredLocationScreenKt` (loads zones, multi-selects preferred home zones, submits via `DriverPreferredZoneViewModel`)
- **Documents & KYC:** `MyDocumentsActivity`, `AadharDocActivity`, `PanCardDocActivity`, `DrivingLicenseDocActivity`, `PoliceVerificationActivity`, `EShramDocActivity`, `DocumentVerification`
- **BGV (Background Verification):** `BGVPaymentPending`, `BgvVerificationStatus`, `ResubmitBgvDocuments`, `TempStoppedOnboardingPage`
- **Vaccination & Address:** `VerifyVaccinationBaseActivity`, `VaccinationDosageActivity`, `DriverVaccinationConfirmationActivity`, `DeliveryAddress` (uniform/kit delivery)
- **Onboarding Media & Stories:** `DriverStories`, `OnBoardingTrainingVideos`, `ProfileActivation`, `DrivingPlanCategory`, `UploadPicture`

### B. Training, LMS & Simulation
- **Dummy Booking Simulator:** `DummyBookingFlow` — Lets new drivers practice accepting and completing a simulated booking before going live.
- **LMS & Quizzes:** `LMSActivity`, `LMSTrainingVideos`, `LMSSubQuestionActivity`, `TrainingVideos`, `DriverQuizActivity`, `DriverQuizResult`, `VideoPlayerActivity`

### C. Home, Duty Status & Demand Discovery (RN + Native)
- **Duty Toggle & Health Checks:** `checkInDriver`, `checkOutDriver`, `changeDriverStateTo`, `checkOfficeLocationAndSlots`, `EssentialServicesMonitor`, `MockLocationEnableActivity`
- **Auto-Checkout:** `AutoCheckoutConfirm`, `AutoCheckoutReceiver`, `CountDownView` (warns driver before auto-checking out on inactivity)
- **Heatmaps (Compose):** `HeatMapActivity` (`heatMapZone` package + `heat_map_lottie.json` + `heat_map_style.json`)
- **Booking Discovery (RN):** `BookingList`, `BookingListView`, `BookingTile`, `FutureBookings`, `AdvancedBookings`, `BookingSuggestion`, `FilterModal`

### D. Incoming Booking & Active Trip
- **Incoming Alert & Overlay:** `IncomingReceiver`, `FloatingBubbleService`, `BubbleService`
- **Booking Details & Modification (Compose/Native):** `BookingDetailsActivity`, `BookingDetails`, `BookingModificationActivity` (`ModificationCard`), `FututreBookingCheckIn`
- **Trip Execution (RN + Native):**
  - `GetDirectionPopup`, `RapidoTrackingScreen`, `AddressToLatLngActivity`, `CarParkingCodeScannerActivity`
  - `RegNoChoosePopup` (select customer car registration), `checklistAction` / `checklistFilled` / `UploadChecklistService` (B2B vehicle inspection)
  - `callCustomer`, `DUDriverChatActivity` (in-app chat)
  - `ThermometerPhotoActivity`, `CameraXActivity` (front camera selfie), `CameraCaptureActivity`, `VideoActivity`, `PreviewVideoActivity`
- **Cancellation & Checkout:** `ConfirmCancellationPopup`, `CheckOutHandlePopUp`, `CashAmountPopup` (cash collection confirmation), `BookingSummaryActivity`, `EarningsBreakupComponent`

### E. Wallet, Plans, Earnings & Incentives
- **Wallet & Payouts:** `WithdrawMoneyActivity` (`instantWithdrawal` package), `AddMoneyActivity` (`razorpay` + `juspay`)
- **Plans & Performance:** `DriverPlanActivity`, `ChangePlan`, `DriverPerformanceActivity`, `MyPerformance`, `CarTypes`
- **Incentives & Gamification:** `DriverIncentiveCard`, `AllIncetiveCard`, `LeaderBoardWebView`, `ScratchAndEarn`, `ScratchCardActivity`, `DriverReferralBaseActivity`, `ReferAndEarn`

### F. Support, Safety & Profile
- **Safety & Accidents:** `AccidentReporting` (with `FileUploadService$uploadAccidentPhoto`), `DriverInsurance`
- **Ticketing:** `TicketConcerns`, `TicketDescription`, `TicketUploadReceipt`, `TicketAttachments`, `allowOnTripTicket`
- **Profile & Vacation:** `DriverProfileActivity`, `PlanVacationWebView`, `GenericWebViewActivity`, `WebViewActivity`
- **Notification Inbox & Popups (RN):** `NotificationInboxComponent`, `NotificationDetailComponent`, `NotificationPopup`, `OfflinePopup`, `ConnectionTimeoutPopup`, `OptedInSuccessPopup`, `AlertActionPopup`, `SurveyModal`
