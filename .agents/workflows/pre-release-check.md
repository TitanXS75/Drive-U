# Workflow: Pre-Release Verification

1. Run `pnpm typecheck` and `pnpm test`.
2. Run `pnpm --filter @drivepro/website build` to confirm zero Vite production build errors.
3. Verify `app-client/app.config.ts` and `app-driver/app.config.ts` have:
   - Unique iOS `bundleIdentifier` and Android `package`
   - Required `ios.infoPlist` keys (`NSLocationWhenInUseUsageDescription`, `NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription`)
   - Required `android.permissions`
4. Audit `.env.example` and client code to ensure zero server secrets (`SERVICE_ROLE_KEY`, Cloudinary secret, OTP API keys) exist in `EXPO_PUBLIC_*` or `VITE_*` variables.
