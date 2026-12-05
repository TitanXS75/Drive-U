import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "DrivePro Driver",
  slug: "drivepro-driver",
  version: "0.1.0",
  orientation: "portrait",
  scheme: "drivepro-driver",
  userInterfaceStyle: "light",
  newArchEnabled: true,
  ios: {
    supportsTablet: false,
    bundleIdentifier: "in.drivepro.driver",
    infoPlist: {
      NSLocationWhenInUseUsageDescription:
        "DrivePro Driver uses your location for pickup and showroom navigation.",
      NSCameraUsageDescription:
        "DrivePro Driver uses the camera to capture vehicle collection and delivery photos and KYC documents.",
      NSPhotoLibraryUsageDescription:
        "DrivePro Driver accesses your photo library to upload driving licence and ID documents.",
      LSApplicationQueriesSchemes: ["tel"]
    }
  },
  android: {
    package: "in.drivepro.driver",
    permissions: [
      "ACCESS_FINE_LOCATION",
      "ACCESS_COARSE_LOCATION",
      "CAMERA",
      "READ_MEDIA_IMAGES",
      "POST_NOTIFICATIONS"
    ]
  },
  plugins: ["expo-secure-store"]
};

export default config;
